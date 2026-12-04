import mongoose from "mongoose";
import LiveScore from "../models/LiveScore.js";
import Match from "../models/Match.js";
import PlayingXI from "../models/PlayingXI.js";
import OpponentRoster from "../models/OpponentRoster.js";

const DISMISSAL_TYPES = [
  "Bowled",
  "Caught",
  "Caught Behind",
  "LBW",
  "Run Out",
  "Stumped",
  "Hit Wicket",
  "Obstructing the Field",
  "Timed Out",
  "Retired Out",
  "Hit the Ball Twice",
];

const NON_BOWLER_WICKETS = [
  "Run Out",
  "Obstructing the Field",
  "Timed Out",
  "Retired Out",
  "Hit the Ball Twice",
];

const getOvers = (balls) =>
  `${Math.floor(balls / 6)}.${balls % 6}`;

const getCurrentInnings = (liveScore) =>
  liveScore.innings[liveScore.currentInnings - 1];

const getBatsman = (innings, name) =>
  innings.batsmen.find((b) => b.name === name);

const getBowler = (innings, name) =>
  innings.bowlers.find((b) => b.name === name);

const clone = (value) =>
  JSON.parse(JSON.stringify(value));

const getMaxOvers = (format) => {
  const limits = {
    T6: 6,
    T8: 8,
    T10: 10,
    T12: 12,
    T20: 20,
    ODI: 50,
    Test: null,
  };

  return Object.prototype.hasOwnProperty.call(limits, format)
    ? limits[format]
    : 20;
};

const getPlayer = (players, playerId) =>
  players.find((p) => String(p._id) === String(playerId));

const getPlayerName = (player) =>
  player?.name?.trim() || "";

const getPlayerInfo = (player) => ({
  playerId: String(player._id),
  name: getPlayerName(player),
  jersey: String(player.jersey ?? ""),
});

// ==========================================
// EXTRAS CALCULATION
// ==========================================

const calculateExtras = (balls = []) => {
  const extras = {
    wides: 0,
    noBalls: 0,
    byes: 0,
    legByes: 0,
  };

  for (const ball of balls) {
    const extraRuns = Number(ball.extraRuns || 0);

    if (ball.type === "wide") {
      extras.wides += extraRuns;
    } else if (ball.type === "noball") {
      extras.noBalls += extraRuns;
    } else if (ball.type === "bye") {
      extras.byes += extraRuns;
    } else if (ball.type === "legbye") {
      extras.legByes += extraRuns;
    }
  }

  return extras;
};

// पुराने documents में Extras को saved deliveries से
// calculate करके sync करें.
const ensureExtras = (innings) => {
  innings.extras = calculateExtras(innings.balls || []);
  return innings.extras;
};

// ==========================================
// PLAYING XI + OPPONENT ROSTER
// ==========================================

const getTeamLineups = async (matchId) => {
  const lineup = await PlayingXI.findOne({
    matchId: String(matchId),
  }).populate("selectedIds", "name jersey role photo");

  if (!lineup) return null;

  const roster = await OpponentRoster.findOne({
    matchId: String(matchId),
  });

  const rosterPlayers = roster?.playerEntries || [];

  const opponentIds = (
    lineup.opponentRosterSelectedIds || []
  ).map(String);

  const opponent = opponentIds
    .map((id) => {
      const player = rosterPlayers.find(
        (item) => String(item._id) === id
      );

      if (!player) return null;

      return {
        _id: String(player._id),
        name: player.name,
        jersey: player.jersey || "",
        role: player.role || "Player",
      };
    })
    .filter(Boolean);

  return {
    fearless: (lineup.selectedIds || []).filter(
      (player) => player && player._id
    ),
    opponent,
  };
};

const getSelectedTeams = (lineups, battingSide) => {
  const battingXI = lineups[battingSide];

  const bowlingSide =
    battingSide === "fearless" ? "opponent" : "fearless";

  const bowlingXI = lineups[bowlingSide];

  return {
    battingXI,
    bowlingXI,
  };
};

const validateStartingPlayers = (
  battingXI,
  bowlingXI,
  strikerId,
  nonStrikerId,
  bowlerId
) => {
  const striker = getPlayer(battingXI, strikerId);
  const nonStriker = getPlayer(battingXI, nonStrikerId);
  const bowler = getPlayer(bowlingXI, bowlerId);

  if (!striker || !nonStriker || !bowler) {
    return {
      error: "खिलाड़ियों को उनकी सही Playing XI से select करें।",
    };
  }

  if (String(striker._id) === String(nonStriker._id)) {
    return {
      error: "Striker और Non-striker अलग खिलाड़ी होने चाहिए।",
    };
  }

  return {
    striker,
    nonStriker,
    bowler,
  };
};

// ==========================================
// UNDO SNAPSHOT
// ==========================================

const createSnapshot = (innings) => ({
  score: innings.score,
  wickets: innings.wickets,
  legalBalls: innings.legalBalls,

  striker: innings.striker,
  nonStriker: innings.nonStriker,
  currentBowler: innings.currentBowler,
  previousBowler: innings.previousBowler,

  batsmen: clone(innings.batsmen),
  bowlers: clone(innings.bowlers),

  extras: clone(
    calculateExtras(innings.balls || [])
  ),

  balls: clone(innings.balls),
  currentOver: clone(innings.currentOver),
  commentary: clone(innings.commentary),
  fallOfWickets: clone(innings.fallOfWickets),

  isCompleted: innings.isCompleted,
});

const restoreSnapshot = (innings, snapshot) => {
  innings.score = snapshot.score;
  innings.wickets = snapshot.wickets;
  innings.legalBalls = snapshot.legalBalls;

  innings.striker = snapshot.striker;
  innings.nonStriker = snapshot.nonStriker;
  innings.currentBowler = snapshot.currentBowler;
  innings.previousBowler = snapshot.previousBowler;

  innings.batsmen = snapshot.batsmen;
  innings.bowlers = snapshot.bowlers;

  // Undo ke baad saved balls se Extras dobara calculate honge.
  innings.balls = snapshot.balls || [];
  innings.extras = calculateExtras(innings.balls);

  innings.currentOver = snapshot.currentOver;
  innings.commentary = snapshot.commentary;
  innings.fallOfWickets = snapshot.fallOfWickets || [];

  innings.isCompleted = snapshot.isCompleted;
};

// ==========================================
// COMMENTARY
// ==========================================

const getCommentary = ({
  type,
  runs,
  dismissalType,
  batter,
  bowler,
}) => {
  if (type === "wicket") {
    const lines = {
      Bowled: `अरे गजब! ${bowler} ने ${batter} के डंडे बिखेर दए!`,
      Caught: `हाय रे! ${batter} का कैच लपक लओ गओ!`,
      "Caught Behind": `पीछे कैच! ${batter} वापस लौट गए!`,
      LBW: `पगबाधा! अंपायर ने उंगली उठा दी!`,
      "Run Out": `काय जल्दी थी! ${batter} रन आउट हो गए!`,
      Stumped: `बल्लेबाज क्रीज से बाहर, विकेटकीपर ने गिल्लियाँ उड़ा दीं!`,
      "Hit Wicket": `अरे! बल्लेबाज खुदै विकेट से टकरा गए!`,
      "Obstructing the Field": `खेल में बाधा, बल्लेबाज आउट!`,
      "Timed Out": `समय निकल गओ, बल्लेबाज आउट!`,
      "Retired Out": `${batter} मैदान से वापस लौटे!`,
      "Hit the Ball Twice": `गेंद को दो बार मार दओ, बल्लेबाज आउट!`,
    };

    return (
      lines[dismissalType] ||
      `विकेट गिर गओ! ${batter} आउट!`
    );
  }

  if (type === "wide") {
    return "अरे! गेंद तो लाइन से बाहर निकल गई, Wide! कोई रन नहीं जुड़ा।";
  }

  if (type === "noball") {
    return "ये नो बॉल हो गई! इस custom scoring में कोई रन नहीं जुड़ा।";
  }

  if (type === "bye") {
    return "बल्ले से नहीं लगी, लेकिन कोई रन नहीं जुड़ा!";
  }

  if (type === "legbye") {
    return "लेग बाय, लेकिन कोई रन नहीं जुड़ा!";
  }

  if (runs === 6) {
    return "अरे वाह! गेंद गई सीधी सीमा पार, छक्का!";
  }

  if (runs === 4) {
    return "काय बात है! गेंद सीमा रेखा के पार, चौका!";
  }

  if (runs === 0) {
    return "बढ़िया गेंद! बल्लेबाज को कोई मौका नहीं!";
  }

  if (runs === 1) {
    return "समझदारी से एक रन ले लओ!";
  }

  if (runs === 2) {
    return "दो रन दौड़कर निकाल लए!";
  }

  if (runs === 3) {
    return "तीन रन! बढ़िया दौड़ लगाई!";
  }

  return `${runs} रन बन गए!`;
};

const pushCommentary = (innings, message) => {
  innings.commentary.unshift(message);
  innings.commentary = innings.commentary.slice(0, 100);
};

const ensureBowler = (innings, bowlerName) => {
  let bowler = getBowler(innings, bowlerName);

  if (!bowler) {
    innings.bowlers.push({
      name: bowlerName,
    });

    bowler = getBowler(innings, bowlerName);
  }

  return bowler;
};

const finishIfNeeded = (innings, format) => {
  const maxOvers = getMaxOvers(format);

  if (innings.wickets >= 10) {
    innings.isCompleted = true;
    return "All out!";
  }

  if (
    maxOvers !== null &&
    innings.legalBalls >= maxOvers * 6
  ) {
    innings.isCompleted = true;
    return "Overs completed!";
  }

  return "";
};

// ==========================================
// GET: LIVE SCORE
// ==========================================

export const getLiveScore = async (req, res) => {
  try {
    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID",
      });
    }

    const liveScore = await LiveScore.findOne({
      matchId,
    });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found for this match",
      });
    }

    // हर innings के Extras को saved deliveries से sync करें।
    let changed = false;

    for (const innings of liveScore.innings) {
      const calculatedExtras = calculateExtras(
        innings.balls || []
      );

      const currentExtras = innings.extras || {};

      const isDifferent =
        Number(currentExtras.wides || 0) !== calculatedExtras.wides ||
        Number(currentExtras.noBalls || 0) !== calculatedExtras.noBalls ||
        Number(currentExtras.byes || 0) !== calculatedExtras.byes ||
        Number(currentExtras.legByes || 0) !== calculatedExtras.legByes;

      if (isDifferent) {
        innings.extras = calculatedExtras;
        changed = true;
      }
    }

    if (changed) {
      await liveScore.save();
    }

    return res.status(200).json({
      success: true,
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch live score",
      error: error.message,
    });
  }
};

// ==========================================
// POST: START LIVE SCORING
// ==========================================

export const startLiveScore = async (req, res) => {
  try {
    const {
      matchId,
      battingSide = "fearless",
      strikerId,
      nonStrikerId,
      bowlerId,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Valid Match ID जरूरी है।",
      });
    }

    if (!["fearless", "opponent"].includes(battingSide)) {
      return res.status(400).json({
        success: false,
        message: "battingSide fearless या opponent होना चाहिए।",
      });
    }

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    const existingScore = await LiveScore.findOne({
      matchId,
    });

    if (existingScore) {
      return res.status(409).json({
        success: false,
        message: "इस मैच की Live Scoring पहले से मौजूद है।",
        data: existingScore,
      });
    }

    const lineups = await getTeamLineups(matchId);

    if (
      !lineups ||
      lineups.fearless.length !== 11 ||
      lineups.opponent.length !== 11
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Fearless Fighters की 11 खिलाड़ियों वाली Playing XI और opponent की Approved 11-player roster जरूरी है।",
      });
    }

    const { battingXI, bowlingXI } =
      getSelectedTeams(lineups, battingSide);

    const selected = validateStartingPlayers(
      battingXI,
      bowlingXI,
      strikerId,
      nonStrikerId,
      bowlerId
    );

    if (selected.error) {
      return res.status(400).json({
        success: false,
        message: selected.error,
      });
    }

    const team =
      battingSide === "fearless"
        ? "Fearless Fighters XI"
        : match.opponent || "Opponent";

    const opponent =
      battingSide === "fearless"
        ? match.opponent || "Opponent"
        : "Fearless Fighters XI";

    const firstInnings = {
      inningsNumber: 1,
      battingTeam: team,
      bowlingTeam: opponent,

      battingXI: battingXI.map((p) => String(p._id)),
      bowlingXI: bowlingXI.map((p) => String(p._id)),

      score: 0,
      wickets: 0,
      legalBalls: 0,

      striker: getPlayerName(selected.striker),
      nonStriker: getPlayerName(selected.nonStriker),
      currentBowler: getPlayerName(selected.bowler),

      batsmen: [
        getPlayerInfo(selected.striker),
        getPlayerInfo(selected.nonStriker),
      ],

      bowlers: [
        getPlayerInfo(selected.bowler),
      ],

      extras: {
        wides: 0,
        noBalls: 0,
        byes: 0,
        legByes: 0,
      },

      balls: [],
      currentOver: [],

      commentary: [
        "मैच शुरू हो गओ! अब देखत हैं कौन मचाएगो धमाल!",
      ],

      fallOfWickets: [],
      history: [],
      isCompleted: false,
    };

    const liveScore = await LiveScore.create({
      matchId,
      team,
      opponent,
      format: match.format || "T20",
      status: "Live",
      currentInnings: 1,
      innings: [firstInnings],
      startedAt: new Date(),
    });

    await Match.findByIdAndUpdate(matchId, {
      status: "Live",
    });

    return res.status(201).json({
      success: true,
      message: "Live scoring started successfully",
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to start live scoring",
      error: error.message,
    });
  }
};

// ==========================================
// POST: ADD A DELIVERY
// ==========================================

export const addDelivery = async (req, res) => {
  try {
    const {
      type = "run",
      runs = 0,
      dismissedBatter,
      incomingBatterId,
      dismissalType,
    } = req.body;

    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID",
      });
    }

    const allowedTypes = [
      "run",
      "wide",
      "noball",
      "bye",
      "legbye",
      "wicket",
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery type",
      });
    }

    // Extras में हमेशा zero runs ही स्वीकार होंगे।
    const extraTypes = ["wide", "noball", "bye", "legbye"];
    const deliveryRuns = extraTypes.includes(type) ? 0 : Number(runs);

    if (
      !Number.isInteger(deliveryRuns) ||
      deliveryRuns < 0 ||
      deliveryRuns > 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Runs must be a whole number between 0 and 6",
      });
    }

    if (
      type === "wicket" &&
      !DISMISSAL_TYPES.includes(dismissalType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid dismissal type select करें।",
      });
    }

    const liveScore = await LiveScore.findOne({
      matchId,
    });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live scoring has not been started",
      });
    }

    if (liveScore.status !== "Live") {
      return res.status(400).json({
        success: false,
        message: "Scoring is not currently active",
      });
    }

    const innings = getCurrentInnings(liveScore);

    if (!innings || innings.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "This innings has been completed",
      });
    }

    if (!innings.currentBowler) {
      return res.status(400).json({
        success: false,
        message: "अगला ओवर शुरू करने से पहले नया bowler select करें।",
      });
    }

    if (innings.wickets >= 10) {
      return res.status(400).json({
        success: false,
        message: "All wickets have fallen",
      });
    }

    const striker = innings.striker;
    const nonStriker = innings.nonStriker;
    const currentBowler = innings.currentBowler;

    if (!striker || !nonStriker) {
      return res.status(400).json({
        success: false,
        message: "दोनों बल्लेबाज crease पर होने चाहिए।",
      });
    }

    // पुरानी deliveries से Extras sync करें।
    ensureExtras(innings);

    // हर delivery से पहले snapshot।
    const snapshot = createSnapshot(innings);

    let batterRuns = 0;
    let extraRuns = 0;
    let totalRuns = 0;
    let isLegal = true;
    let label = String(deliveryRuns);
    let wicket = false;

    // ======================================
    // CUSTOM DELIVERY SCORING
    // ======================================

    if (type === "run") {
      batterRuns = deliveryRuns;
      totalRuns = deliveryRuns;

    } else if (type === "wide") {
      // Wide: zero runs, illegal delivery.
      isLegal = false;
      extraRuns = 0;
      totalRuns = 0;
      label = "Wd";

    } else if (type === "noball") {
      // No Ball: zero runs, illegal delivery.
      isLegal = false;
      batterRuns = 0;
      extraRuns = 0;
      totalRuns = 0;
      label = "Nb";

    } else if (type === "bye") {
      // Bye: zero runs, legal delivery.
      isLegal = true;
      extraRuns = 0;
      totalRuns = 0;
      label = "B0";

    } else if (type === "legbye") {
      // Leg Bye: zero runs, legal delivery.
      isLegal = true;
      extraRuns = 0;
      totalRuns = 0;
      label = "Lb0";

    } else if (type === "wicket") {
      wicket = true;
      isLegal = true;
      label = "W";
    }

    // ======================================
    // WICKET PROCESSING
    // ======================================

    let dismissedName = "";
    let incomingName = "";

    if (wicket) {
      dismissedName = dismissedBatter;

      if (![striker, nonStriker].includes(dismissedName)) {
        return res.status(400).json({
          success: false,
          message: "Dismissed batter crease पर मौजूद होना चाहिए।",
        });
      }

      const outgoing = getBatsman(innings, dismissedName);

      if (!outgoing || outgoing.isOut) {
        return res.status(400).json({
          success: false,
          message: "यह बल्लेबाज पहले ही आउट हो चुका है।",
        });
      }

      const isTenthWicket = innings.wickets === 9;

      if (!isTenthWicket) {
        if (!incomingBatterId) {
          return res.status(400).json({
            success: false,
            message: "नया बल्लेबाज Playing XI से select करें।",
          });
        }

        const availablePlayers = innings.battingXI || [];

        if (
          !availablePlayers.some(
            (id) => String(id) === String(incomingBatterId)
          )
        ) {
          return res.status(400).json({
            success: false,
            message: "नया बल्लेबाज इस टीम की Playing XI में नहीं है।",
          });
        }

        const matchLineups = await getTeamLineups(matchId);

        const battingPlayers = matchLineups
          ? [
              ...matchLineups.fearless,
              ...matchLineups.opponent,
            ]
          : [];

        const incomingPlayer = getPlayer(
          battingPlayers,
          incomingBatterId
        );

        if (!incomingPlayer) {
          return res.status(400).json({
            success: false,
            message: "Selected player नहीं मिला।",
          });
        }

        incomingName = getPlayerName(incomingPlayer);

        if (
          innings.batsmen.some(
            (b) => b.name === incomingName
          )
        ) {
          return res.status(400).json({
            success: false,
            message: "यह खिलाड़ी पहले बल्लेबाजी कर चुका है।",
          });
        }
      }

      outgoing.isOut = true;
      outgoing.dismissal = dismissalType;

      innings.wickets += 1;

      if (!isTenthWicket) {
        const matchLineups = await getTeamLineups(matchId);

        const allPlayers = matchLineups
          ? [
              ...matchLineups.fearless,
              ...matchLineups.opponent,
            ]
          : [];

        const incomingPlayer = getPlayer(
          allPlayers,
          incomingBatterId
        );

        if (!incomingPlayer) {
          return res.status(400).json({
            success: false,
            message: "Incoming player नहीं मिला।",
          });
        }

        innings.batsmen.push(
          getPlayerInfo(incomingPlayer)
        );

        if (dismissedName === striker) {
          innings.striker = incomingName;
        } else {
          innings.nonStriker = incomingName;
        }
      }
    }

    // ======================================
    // BATSMAN SCORE
    // ======================================

    const batter = getBatsman(innings, striker);
    const bowler = ensureBowler(innings, currentBowler);

    if (batter) {
      if (type === "run" || type === "noball") {
        batter.runs += batterRuns;

        if (isLegal) {
          batter.balls += 1;
        }

        if (batterRuns === 4) batter.fours += 1;
        if (batterRuns === 6) batter.sixes += 1;

      } else if (
        type === "bye" ||
        type === "legbye"
      ) {
        batter.balls += 1;

      } else if (type === "wicket") {
        batter.balls += 1;
      }
    }

    // ======================================
    // BOWLER FIGURES
    // ======================================

    if (isLegal) {
      bowler.legalBalls += 1;
    }

    if (type === "wide" || type === "noball") {
      bowler.runsConceded += totalRuns;

    } else if (
      type === "run" ||
      type === "wicket"
    ) {
      bowler.runsConceded += batterRuns;
    }

    // Wide aur No Ball ki delivery count hogi,
    // lekin in par zero runs add honge.
    if (type === "wide") {
      bowler.wides += 1;
    }

    if (type === "noball") {
      bowler.noBalls += 1;
    }

    if (
      wicket &&
      !NON_BOWLER_WICKETS.includes(dismissalType)
    ) {
      bowler.wickets += 1;
    }

    // ======================================
    // TEAM SCORE
    // ======================================

    innings.score += totalRuns;

    // ======================================
    // EXTRAS SUMMARY
    // ======================================

    if (type === "wide") {
      innings.extras.wides += extraRuns;

    } else if (type === "noball") {
      innings.extras.noBalls += extraRuns;

    } else if (type === "bye") {
      innings.extras.byes += extraRuns;

    } else if (type === "legbye") {
      innings.extras.legByes += extraRuns;
    }

    // ======================================
    // LEGAL BALL COUNT
    // ======================================

    if (isLegal) {
      innings.legalBalls += 1;
    }

    const overNumber = Math.floor(
      (innings.legalBalls - (isLegal ? 1 : 0)) / 6
    );

    const ballNumber = isLegal
      ? ((innings.legalBalls - 1) % 6) + 1
      : (innings.legalBalls % 6) + 1;

    // ======================================
    // COMMENTARY
    // ======================================

    const commentary = getCommentary({
      type,
      runs: deliveryRuns,
      dismissalType,
      batter: dismissedName || striker,
      bowler: currentBowler,
    });

    const description = wicket
      ? `${commentary}${incomingName ? ` नया बल्लेबाज: ${incomingName}` : ""}`
      : commentary;

    // ======================================
    // SAVE DELIVERY
    // ======================================

    innings.balls.push({
      over: overNumber,
      ball: ballNumber,
      label,
      type,

      batterRuns,
      extraRuns,
      totalRuns,

      isLegal,
      isWicket: wicket,

      dismissedBatter: dismissedName,
      incomingBatter: incomingName,
      dismissalType: wicket ? dismissalType : "",

      striker,
      nonStriker,
      bowler: currentBowler,

      description,
    });

    innings.currentOver.push(label);

    // ======================================
    // FALL OF WICKETS
    // ======================================

    if (wicket) {
      innings.fallOfWickets.push({
        wicketNumber: innings.wickets,
        score: innings.score,
        over: getOvers(innings.legalBalls),
        batter: dismissedName,
        dismissalType,
      });
    }

    // ======================================
    // STRIKE CHANGE
    // ======================================

    if (totalRuns % 2 === 1) {
      [innings.striker, innings.nonStriker] = [
        innings.nonStriker,
        innings.striker,
      ];
    }

    // ======================================
    // OVER COMPLETION
    // ======================================

    const overCompleted =
      isLegal && innings.legalBalls % 6 === 0;

    if (overCompleted) {
      [innings.striker, innings.nonStriker] = [
        innings.nonStriker,
        innings.striker,
      ];

      innings.previousBowler = currentBowler;
      innings.currentBowler = "";
      innings.currentOver = [];
    }

    // ======================================
    // SAVE HISTORY
    // ======================================

    innings.history.push(snapshot);

    // ======================================
    // CHECK INNINGS COMPLETION
    // ======================================

    const completionMessage = finishIfNeeded(
      innings,
      liveScore.format
    );

    pushCommentary(
      innings,
      `${getOvers(innings.legalBalls)} ओवर — ${description}`
    );

    if (overCompleted && !completionMessage) {
      pushCommentary(
        innings,
        "ओवर पूरा भओ! अब नया गेंदबाज मैदान में आएगो!"
      );
    }

    if (completionMessage) {
      pushCommentary(
        innings,
        `पारी समाप्त! ${completionMessage}`
      );

      liveScore.status = "Paused";
    }

    // ======================================
    // SAVE LIVE SCORE
    // ======================================

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: "Delivery added successfully",
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add delivery",
      error: error.message,
    });
  }
};
// ==========================================
// PATCH: CHANGE BOWLER
// ==========================================

export const changeBowler = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { bowlerId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID",
      });
    }

    const liveScore = await LiveScore.findOne({
      matchId,
    });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    if (liveScore.status !== "Live") {
      return res.status(400).json({
        success: false,
        message: "Scoring is not active",
      });
    }

    const innings = getCurrentInnings(liveScore);

    if (!innings || innings.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "Innings completed",
      });
    }

    if (innings.legalBalls % 6 !== 0) {
      return res.status(400).json({
        success: false,
        message: "Bowler केवल ओवर पूरा होने पर बदला जा सकता है।",
      });
    }

    if (!bowlerId) {
      return res.status(400).json({
        success: false,
        message: "नया bowler select करें।",
      });
    }

    if (
      !(innings.bowlingXI || []).some(
        (id) => String(id) === String(bowlerId)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Bowler विपक्षी टीम की Playing XI में होना चाहिए।",
      });
    }

    const lineups = await getTeamLineups(matchId);

    const allPlayers = lineups
      ? [
          ...lineups.fearless,
          ...lineups.opponent,
        ]
      : [];

    const player = getPlayer(allPlayers, bowlerId);

    if (!player) {
      return res.status(400).json({
        success: false,
        message: "Bowler नहीं मिला।",
      });
    }

    const newBowlerName = getPlayerName(player);

    if (newBowlerName === innings.previousBowler) {
      return res.status(400).json({
        success: false,
        message: "पिछले ओवर वाला bowler लगातार अगला ओवर नहीं डाल सकता।",
      });
    }

    innings.currentBowler = newBowlerName;

    ensureBowler(innings, newBowlerName);

    pushCommentary(
      innings,
      `नए ओवर की जिम्मेदारी ${newBowlerName} के नाम!`
    );

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: "Bowler changed successfully",
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to change bowler",
      error: error.message,
    });
  }
};

// ==========================================
// POST: UNDO LAST DELIVERY
// ==========================================

export const undoLastDelivery = async (req, res) => {
  try {
    const { matchId } = req.params;

    const liveScore = await LiveScore.findOne({
      matchId,
    });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    if (liveScore.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Completed match में Undo नहीं कर सकते।",
      });
    }

    const innings = getCurrentInnings(liveScore);

    if (!innings || !innings.history?.length) {
      return res.status(400).json({
        success: false,
        message: "Undo करने के लिए कोई delivery नहीं है।",
      });
    }

    const snapshot = innings.history.pop();

    restoreSnapshot(innings, snapshot);

    liveScore.status = "Live";
    liveScore.completedAt = null;

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: "Last delivery successfully undone",
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to undo delivery",
      error: error.message,
    });
  }
};

// ==========================================
// PATCH: PAUSE OR RESUME SCORING
// ==========================================

export const updateScoringStatus = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { status } = req.body;

    if (!["Live", "Paused"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Live or Paused",
      });
    }

    const liveScore = await LiveScore.findOne({
      matchId,
    });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    if (liveScore.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Completed match cannot be resumed",
      });
    }

    liveScore.status = status;

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: `Scoring ${status.toLowerCase()} successfully`,
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update scoring status",
      error: error.message,
    });
  }
};
// ==========================================
// PATCH: FINISH CURRENT INNINGS
// ==========================================

export const finishInnings = async (req, res) => {
  try {
    const { matchId } = req.params;

    const liveScore = await LiveScore.findOne({
      matchId,
    });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    const innings = getCurrentInnings(liveScore);

    if (!innings || innings.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "Innings is already completed",
      });
    }

    ensureExtras(innings);

    innings.isCompleted = true;

    pushCommentary(
      innings,
      "पारी पूरी भई! खिलाड़ियों ने बढ़िया खेल दिखायो!"
    );

    liveScore.status = "Paused";

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: "Innings completed successfully",
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to finish innings",
      error: error.message,
    });
  }
};

// ==========================================
// POST: START NEXT INNINGS
// ==========================================

export const startNextInnings = async (req, res) => {
  try {
    const { matchId } = req.params;

    const {
      strikerId,
      nonStrikerId,
      bowlerId,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID",
      });
    }

    const liveScore = await LiveScore.findOne({
      matchId,
    });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    const previousInnings = getCurrentInnings(liveScore);

    if (!previousInnings?.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "Finish the current innings first",
      });
    }

    if (liveScore.innings.length >= 2) {
      return res.status(400).json({
        success: false,
        message: "Both innings have already been started",
      });
    }

    const battingXI = previousInnings.bowlingXI || [];
    const bowlingXI = previousInnings.battingXI || [];

    const lineups = await getTeamLineups(matchId);

    if (!lineups) {
      return res.status(400).json({
        success: false,
        message: "Playing XI नहीं मिली।",
      });
    }

    const allPlayers = [
      ...lineups.fearless,
      ...lineups.opponent,
    ];

    const getById = (id) =>
      allPlayers.find(
        (p) => String(p._id) === String(id)
      );

    const striker = getById(strikerId);
    const nonStriker = getById(nonStrikerId);
    const bowler = getById(bowlerId);

    if (
      !striker ||
      !nonStriker ||
      !bowler ||
      !battingXI.some(
        (id) => String(id) === String(strikerId)
      ) ||
      !battingXI.some(
        (id) => String(id) === String(nonStrikerId)
      ) ||
      !bowlingXI.some(
        (id) => String(id) === String(bowlerId)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "दूसरी पारी के खिलाड़ियों को सही Playing XI से select करें।",
      });
    }

    if (String(strikerId) === String(nonStrikerId)) {
      return res.status(400).json({
        success: false,
        message: "Striker और Non-striker अलग होने चाहिए।",
      });
    }

    const nextInnings = {
      inningsNumber: 2,
      battingTeam: previousInnings.bowlingTeam,
      bowlingTeam: previousInnings.battingTeam,

      battingXI,
      bowlingXI,

      score: 0,
      wickets: 0,
      legalBalls: 0,

      striker: getPlayerName(striker),
      nonStriker: getPlayerName(nonStriker),
      currentBowler: getPlayerName(bowler),

      batsmen: [
        getPlayerInfo(striker),
        getPlayerInfo(nonStriker),
      ],

      bowlers: [
        getPlayerInfo(bowler),
      ],

      extras: {
        wides: 0,
        noBalls: 0,
        byes: 0,
        legByes: 0,
      },

      balls: [],
      currentOver: [],

      commentary: [
        "दूसरी पारी शुरू! अब जीत के लिए लक्ष्य का पीछा करौ!",
      ],

      fallOfWickets: [],
      history: [],
      isCompleted: false,
    };

    liveScore.innings.push(nextInnings);
    liveScore.currentInnings = 2;
    liveScore.status = "Live";

    await liveScore.save();

    return res.status(200).json({
      success: true,
      message: "Second innings started successfully",
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to start next innings",
      error: error.message,
    });
  }
};

// ==========================================
// PATCH: COMPLETE THE MATCH
// ==========================================

export const completeLiveMatch = async (req, res) => {
  try {
    const { matchId } = req.params;

    const liveScore = await LiveScore.findOne({
      matchId,
    });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Live score not found",
      });
    }

    const innings = getCurrentInnings(liveScore);

    if (innings && !innings.isCompleted) {
      ensureExtras(innings);
      innings.isCompleted = true;
    }

    liveScore.status = "Completed";
    liveScore.completedAt = new Date();

    await liveScore.save();

    await Match.findByIdAndUpdate(matchId, {
      status: "Completed",
      isPublicLiveScore: false,
    });

    return res.status(200).json({
      success: true,
      message: "Match completed successfully",
      data: liveScore,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to complete match",
      error: error.message,
    });
  }
};



export const getPublicLiveScore = async (req, res) => {
  try {
    const { matchId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(matchId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID.",
      });
    }

    // Match fetch करें
    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found.",
      });
    }

    // Completed match का historical result public रहेगा।
    // Live या Paused match के लिए Admin का Public Live Score ON होना जरूरी है।
    const isCompleted = match.status === "Completed";

    if (!isCompleted && !match.isPublicLiveScore) {
      return res.status(403).json({
        success: false,
        message: "Public Live Score is currently disabled.",
      });
    }

    // Saved score fetch करें
    const liveScore = await LiveScore.findOne({ matchId });

    if (!liveScore) {
      return res.status(404).json({
        success: false,
        message: "Match scorecard not found.",
      });
    }

    // पुराने records के Extras को deliveries से calculate करें।
    const innings = liveScore.innings || [];

    for (const inning of innings) {
      inning.extras = calculateExtras(inning.balls || []);
    }

    return res.status(200).json({
      success: true,
      message: "Match result fetched successfully.",
      match,
      liveScore,
    });

  } catch (error) {
    console.error("Public Live Score error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch match result.",
      error: error.message,
    });
  }
};


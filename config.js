/* Workshop settings. This is the only file you need to edit.
   Setup steps are in the speaker guide, Appendix B. */
window.LAB_CONFIG = {
  // Paste your Power Automate URL between the quotes. Empty = nothing is saved centrally.
  M365_FLOW_URL: "https://default89710de94ddb41eb98d27e9c5ddd89.99.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/29/workflows/3d8d5b2f14164303a77725c3860a944c/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=YiUfZqIpmqMYHuP_j4NIqXsZviHvAh03VFjgTMOkqtY",

  // Optional: link to your Microsoft Lists scoreboard view. Empty = no scoreboard button.
  SCOREBOARD_URL: "",

  // CTF length in minutes, counted from each student's registration.
  // 210 = 12:00 to 3:30, including the 1:00-2:00 lunch break.
  CTF_MINUTES: 210,

  // Live score updates are sent at most this often per student (registering and finishing are sent at once).
  // Microsoft 365 allows about 6,000 flow actions a day: 10 suits about 100 students, 20 suits about 200.
  SCORE_UPDATE_MINUTES: 10,

  // Empty = answers appear as soon as a student finishes.
  // To hold them back until the CTF closes, use: "2026-12-29T15:30:00+05:30"
  ANSWERS_UNLOCK_AT: "",

  // Pre-filled in the registration form.
  COLLEGE: "AVN Institute of Engineering & Technology (AVNIET)"
};

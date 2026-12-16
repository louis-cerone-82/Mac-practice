// Mac's Practice Quizzes — site configuration
//
// Results reporting:
// When a Google Apps Script results URL is pasted in below, finished
// quizzes will POST their results (score, per-topic breakdown, and
// missed questions) to that endpoint, which writes them to the
// private Google Sheet. Leave it empty ("") to disable reporting —
// quizzes work exactly the same, results just stay on this device.
window.MAC_PRACTICE_CONFIG = {
  resultsEndpoint: ""
};

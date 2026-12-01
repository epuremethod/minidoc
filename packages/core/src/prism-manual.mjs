// Prism colours only the blocks minidoc gives it: it must not colour the
// page itself when the page loads. It reads this before its core runs.
globalThis.Prism = { manual: true, disableWorkerMessageHandler: true };

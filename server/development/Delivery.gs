// Private AIWORK mail relay. Only signed requests to the fixed address are accepted.
// The pairing value must stay in the private Google project. Never share the editor.
function setUp() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("secret")) {
    props.setProperty("secret", "__PAIRING_KEY__");
  }
  MailApp.getRemainingDailyQuota();
}
function doPost(e) {
  const result = (text) => ContentService.createTextOutput(text);
  try {
    const props = PropertiesService.getScriptProperties();
    const key = props.getProperty("secret");
    const raw = e.postData.contents;
    if (!key || key.length !== 64 || raw.length > 26000) return result("invalid");
    const req = JSON.parse(raw);
    const sign = s => Utilities.base64Encode(Utilities.computeHmacSha256Signature(s,key,Utilities.Charset.UTF_8));
    if (typeof req.data !== "string" || sign(req.data) !== req.signature) return result("invalid");
    const data = JSON.parse(req.data);
    if (!Number.isSafeInteger(data.time) || Math.abs(Date.now()/1000 - data.time) > 120 ||
        !/^[a-f0-9]{32}$/.test(data.id)) return result("invalid");
    if (data.type === "probe") return result(sign("ready:"+data.id));
    if (data.type !== "send" || !/^[^\s@<>,;]+@[^\s@<>,;]+$/.test(data.reply) ||
        !data.subject.startsWith("[AIWORK] ") || /[\r\n]/.test(data.subject) ||
        data.subject.length > 130 || data.body.length > 4800) return result("invalid");
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(4000)) return result("busy");
    try {
      const now = Math.floor(Date.now()/1000);
      const recent = JSON.parse(props.getProperty("recent") || "{}");
      for (const id of Object.keys(recent)) if (recent[id] < now-300) delete recent[id];
      if (recent[data.id] || Object.keys(recent).length >= 50 || MailApp.getRemainingDailyQuota() < 1) return result("held");
      recent[data.id] = now;
      props.setProperty("recent",JSON.stringify(recent));
      MailApp.sendEmail({to:"support@aiwork.to",name:"AIWORK",replyTo:data.reply,subject:data.subject,body:data.body});
      return result(sign("accepted:"+data.id));
    } finally { lock.releaseLock(); }
  } catch (_) { return result("unconfirmed"); }
}

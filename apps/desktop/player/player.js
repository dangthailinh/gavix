const en = new URLSearchParams(location.search).get("lang") === "en";
document.documentElement.lang = en ? "en" : "vi";
const msg = (vi, eng) => (en ? eng : vi);
const $ = (id) => document.getElementById(id);
const online = document.body.dataset.mode === "online";
const full = $("full"),
  grip = $("grip"),
  chromeBar = $("chrome"),
  notice = $("notice");
let idle,
  loading,
  providerFailed = false;
$("retry").textContent = msg("Tải lại game", "Reload game");
grip.ariaLabel = msg("Hiện thanh điều khiển", "Show controls");
function info(message) {
  notice.textContent = message;
  notice.hidden = !message;
}
function fitOnlineFrame() {
  if (!online) return;
  const screen = $("screen"),
    frame = screen.querySelector("iframe");
  if (!frame) return;
  const width = Number(document.body.dataset.width), height = Number(document.body.dataset.height);
  frame.style.width = width + "px";
  frame.style.height = height + "px";
  const scale = Math.min(screen.clientWidth / width, screen.clientHeight / height);
  frame.style.transform = "translate(-50%, -50%) scale(" + scale + ")";
}
if (online) new ResizeObserver(fitOnlineFrame).observe($("screen"));
function mount() {
  providerFailed = false;
  clearTimeout(loading);
  if (online && !navigator.onLine) {
    $("screen").replaceChildren();
    info(
      msg(
        "Game này cần Internet. Kết nối lại rồi bấm Tải lại game.",
        "This game needs Internet. Reconnect and reload the game.",
      ),
    );
    return;
  }
  info("");
  const frame = document.createElement("iframe");
  frame.title = document.title;
  frame.referrerPolicy = "no-referrer";
  frame.setAttribute(
    "sandbox",
    document.body.dataset.mode === "package" ? "allow-scripts allow-same-origin allow-pointer-lock" : online ? "allow-scripts allow-same-origin" : "allow-scripts",
  );
  frame.setAttribute(
    "allow",
    "camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'",
  );
  frame.src = online
    ? "https://y8.com/embed/" + document.body.dataset.slug
    : document.body.dataset.mode==="package" ? "http://gavixpkg.localhost/"+document.body.dataset.slug.replace(/(^|\/)index\.html$/, "$1") : "../game/index.html?lang=" + (en ? "en" : "vi");
  if (online)
    loading = setTimeout(
      () =>
        info(
          msg(
            "Y8 phản hồi chậm. Anh có thể tải lại game.",
            "Y8 is taking longer to respond. You can reload the game.",
          ),
        ),
      20000,
    );
  frame.onload = () => {
    clearTimeout(loading);
    if (!providerFailed) info("");
  };
  frame.onerror = () => {
    clearTimeout(loading);
    info(
      msg(
        "Nguồn game chưa sẵn sàng. Bấm Tải lại game để thử lại.",
        "Game source unavailable. Reload the game to retry.",
      ),
    );
  };
  $("screen").replaceChildren(frame);
  fitOnlineFrame();
}
function hide() {
  chromeBar.classList.remove("open");
  grip.ariaExpanded = "false";
}
function reveal() {
  if (!document.fullscreenElement) return;
  clearTimeout(idle);
  chromeBar.classList.add("open");
  grip.ariaExpanded = "true";
  idle = setTimeout(() => {
    if (!$("tools").querySelector(":focus-visible")) hide();
  }, 3000);
}
function sync() {
  clearTimeout(idle);
  hide();
  full.textContent = document.fullscreenElement
    ? msg("Thoát toàn màn hình", "Exit fullscreen")
    : msg("Toàn màn hình", "Fullscreen");
}
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $("stage").requestFullscreen();
  } catch {
    info(msg("Không thể mở toàn màn hình.", "Fullscreen is unavailable."));
  }
};
grip.onpointerdown = reveal;
grip.onclick = reveal;
$("tools").onpointermove = reveal;
$("tools").onfocusout = reveal;
$("retry").onclick = mount;
document.onfullscreenchange = sync;
if (online)
  window.addEventListener("offline", () =>
    info(
      msg(
        "Mất kết nối. Kết nối lại rồi bấm Tải lại game.",
        "Connection lost. Reconnect and reload the game.",
      ),
    ),
  );
window.addEventListener("gavix-provider-unavailable", () => {
  providerFailed = true;
  clearTimeout(loading);
  info(
    msg(
      "Y8 không mở được game. Kiểm tra kết nối rồi bấm Tải lại game.",
      "Y8 could not open the game. Check your connection and reload.",
    ),
  );
});

sync();
mount();

const DEFAULT_CONFIG = {
  brandName: "KlimaTor",
  mode: "local",
  gatewayUrl: "https://ha.chebur.shop",
  token: "",
  tariff: 0.35,
  lang: "de",
  pinCode: "7590"
};

function loadConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem("klimator_cfg"));
    const cfg = { ...DEFAULT_CONFIG, ...saved };
    if (!cfg.gatewayUrl || cfg.gatewayUrl.startsWith("http://ha.chebur.shop") || cfg.gatewayUrl.includes("192.168.1.50")) {
      cfg.gatewayUrl = "https://ha.chebur.shop";
    }
    return cfg;
  } catch (e) {
    return { ...DEFAULT_CONFIG };
  }
}

function saveConfig(cfg) {
  if (cfg && cfg.gatewayUrl && cfg.gatewayUrl.startsWith("http://ha.chebur.shop")) {
    cfg.gatewayUrl = cfg.gatewayUrl.replace("http://", "https://");
  }
  localStorage.setItem("klimator_cfg", JSON.stringify(cfg));
}

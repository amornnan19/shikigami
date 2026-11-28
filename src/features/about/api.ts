import { invoke } from "@tauri-apps/api/core";

export interface AppInfo {
  version: string;
  target: string;
}

export const APP_INFO_KEY = ["app-info"];
export const NOTICES_KEY = ["third-party-notices"];
export const SHOW_ABOUT_EVENT = "show-about";
export const REPO_URL = "https://github.com/amornnan19/shikigami";

export function getAppInfo() {
  return invoke<AppInfo>("app_info");
}

export function getThirdPartyNotices() {
  return invoke<string>("third_party_notices");
}

// 飞牛 fpk 应用源数据层：读取 public/apps.json（发布应用源 + 商店展示共用）

export interface AppFileMap {
  [platform: string]: string;
}

export interface FpkApp {
  slug: string;
  appname: string;
  file_prefix: string;
  display_name: string;
  description: string;
  version: string;
  service_port?: number;
  homepage_url?: string;
  icon_url?: string;
  platforms: string[];
  files: AppFileMap;
  sha256?: AppFileMap;
  updated_at?: string;
  app_type?: string;
  category?: string;
}

export interface AppsSource {
  schema_version: number;
  generated_at: string;
  source: {
    name: string;
    url: string;
    site?: string;
  };
  apps: FpkApp[];
}

export async function getApps(): Promise<FpkApp[]> {
  const res = await fetch('/apps.json');
  if (!res.ok) throw new Error(`Failed to load apps.json: ${res.status}`);
  const data: AppsSource = await res.json();
  return data.apps;
}

export interface StellarAssetRef {
  code: string;
  issuer: string | null;
}

export type StellarLinkAsset = StellarAssetRef | string;

export function stellarExpertUrl(asset: StellarLinkAsset): string {
  if (typeof asset === "string" && /^C[A-Z2-7]{55}$/.test(asset)) {
    return `https://stellar.expert/explorer/public/contract/${asset}`;
  }
  if (typeof asset === "string") {
    return `https://stellar.expert/explorer/public/asset/native`;
  }
  const { code, issuer } = asset;
  if (issuer === null) return `https://stellar.expert/explorer/public/asset/native`;
  return `https://stellar.expert/explorer/public/asset/${code}-${issuer}`;
}

export function stellarXUrl(asset: StellarLinkAsset): string {
  if (typeof asset === "string" && /^C[A-Z2-7]{55}$/.test(asset)) {
    return `https://stellarx.com/contract/${asset}`;
  }
  if (typeof asset === "string") return `https://stellarx.com/markets/XLM`;
  const { code, issuer } = asset;
  if (issuer === null) return `https://stellarx.com/markets/XLM`;
  return `https://stellarx.com/markets/${code}:${issuer}`;
}

export function lobstrUrl(asset: StellarLinkAsset): string {
  if (typeof asset === "string" && /^C[A-Z2-7]{55}$/.test(asset)) {
    return `https://lobstr.co/contract/${asset}`;
  }
  if (typeof asset === "string") return `https://lobstr.co/trade/XLM`;
  const { code, issuer } = asset;
  if (issuer === null) return `https://lobstr.co/trade/XLM`;
  return `https://lobstr.co/trade/${code}:${issuer}`;
}

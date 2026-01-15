"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getMultipleStockPrices, getEURUSDRate, convertToEUR } from "@/lib/stocks";
import type { AssetFormData } from "@/types";

export async function createAsset(data: AssetFormData) {
  const asset = await prisma.asset.create({
    data: {
      symbol: data.symbol.toUpperCase(),
      shares: data.shares,
      buyPrice: data.buyPrice,
      currency: data.currency,
    },
  });

  revalidatePath("/portfolio");
  revalidatePath("/");
  return asset;
}

export async function getAssets() {
  return prisma.asset.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function deleteAsset(id: string) {
  await prisma.asset.delete({
    where: { id },
  });

  revalidatePath("/portfolio");
  revalidatePath("/");
}

export async function updateAsset(id: string, data: Partial<AssetFormData>) {
  const asset = await prisma.asset.update({
    where: { id },
    data: {
      ...(data.symbol && { symbol: data.symbol.toUpperCase() }),
      ...(data.shares !== undefined && { shares: data.shares }),
      ...(data.buyPrice !== undefined && { buyPrice: data.buyPrice }),
      ...(data.currency && { currency: data.currency }),
    },
  });

  revalidatePath("/portfolio");
  revalidatePath("/");
  return asset;
}

export interface AssetWithQuote {
  id: string;
  symbol: string;
  name: string | null;
  shares: number;
  buyPrice: number;
  buyPriceEUR: number;
  currency: string;
  currentPrice: number | null;
  currentPriceEUR: number | null;
  currentValue: number | null;
  gainLoss: number | null;
  gainLossPercent: number | null;
}

export async function getAssetsWithQuotes(): Promise<AssetWithQuote[]> {
  const assets = await getAssets();

  if (assets.length === 0) {
    return [];
  }

  const symbols = assets.map((a) => a.symbol);
  const [quotes, eurUsdRate] = await Promise.all([
    getMultipleStockPrices(symbols),
    getEURUSDRate(),
  ]);

  return assets.map((asset) => {
    const quote = quotes.get(asset.symbol);
    const currentPrice = quote?.price ?? null;
    const currentPriceEUR = quote?.priceEUR ?? null;

    // Kaufpreis in EUR umrechnen (falls in USD)
    const buyPriceEUR = asset.currency === "USD"
      ? convertToEUR(asset.buyPrice, eurUsdRate)
      : asset.buyPrice;

    // Werte in EUR berechnen
    const currentValue = currentPriceEUR ? currentPriceEUR * asset.shares : null;
    const totalCostEUR = buyPriceEUR * asset.shares;
    const gainLoss = currentValue ? currentValue - totalCostEUR : null;
    const gainLossPercent = gainLoss ? (gainLoss / totalCostEUR) * 100 : null;

    return {
      id: asset.id,
      symbol: asset.symbol,
      name: quote?.name ?? asset.name,
      shares: asset.shares,
      buyPrice: asset.buyPrice,
      buyPriceEUR,
      currency: asset.currency,
      currentPrice,
      currentPriceEUR,
      currentValue,
      gainLoss,
      gainLossPercent,
    };
  });
}

export async function getPortfolioSummary() {
  const assetsWithQuotes = await getAssetsWithQuotes();

  const totalValue = assetsWithQuotes.reduce(
    (sum, a) => sum + (a.currentValue ?? 0),
    0
  );

  const totalCost = assetsWithQuotes.reduce(
    (sum, a) => sum + a.buyPriceEUR * a.shares,
    0
  );

  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

  return {
    totalValue,
    totalCost,
    totalGainLoss,
    totalGainLossPercent,
    assetCount: assetsWithQuotes.length,
  };
}

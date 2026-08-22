export function buildDestinationCards(results = []) {
  return results.flatMap((peak) => (peak.routes ?? []).map((route) => {
    const difficulty = Math.max(0, Math.min(5, Number(route.difficulty) || 0));
    return {
      id: `${peak.id}-${route.id}`,
      fields: [
        ["地点", peak.name],
        ["路线", route.name],
        ["推荐指数", `${"★".repeat(difficulty)}${"☆".repeat(5 - difficulty)}`],
        ["总距离", route.distance || "待补充"],
        ["累计爬升", route.elevationGain || "待补充"],
        ["预计耗时", route.duration || "待补充"],
      ],
    };
  }));
}

import { useConfigurationContext } from "../root/ConfigurationContext";

const humanize = (value?: string): string =>
  value
    ? value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, " ")
    : "";

export const useStageLabel = (): ((stage?: string) => string) => {
  const { dealStages } = useConfigurationContext();
  return (stage?: string) =>
    dealStages.find((s) => s.value === stage)?.label ?? humanize(stage);
};

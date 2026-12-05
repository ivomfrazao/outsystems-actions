import type { DeploymentType } from '../shared/types';
import { DeploymentType as DType } from '../shared/types';

const URL_PATTERNS = [
  { pattern: 'eSpace_Publish.aspx',   type: DType.eSpace },
  { pattern: 'Solution_Publish.aspx', type: DType.Solution },
  { pattern: 'Staging_Progress.aspx', type: DType.LifeTimeDeployment },
] as const satisfies ReadonlyArray<{ pattern: string; type: DeploymentType }>;

// Service Center publishes application packs (.oap) on Solution_Publish.aspx too;
// only the page heading ("Publish Application Pack") tells them apart.
const APPLICATION_PACK_HEADING = /Publish\s+Application\s+Pack/i;

function isApplicationPackPage(): boolean {
  return Array.from(document.querySelectorAll('[id$="_wtTitle"]'))
    .some(el => APPLICATION_PACK_HEADING.test(el.textContent ?? ''));
}

export function detectPageType(): DeploymentType | null {
  const urlLower = window.location.href.toLowerCase();
  const type = URL_PATTERNS.find(({ pattern }) => urlLower.includes(pattern.toLowerCase()))?.type ?? null;
  if (type === DType.Solution && isApplicationPackPage()) return DType.Application;
  return type;
}

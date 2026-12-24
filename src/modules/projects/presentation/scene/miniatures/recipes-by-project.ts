import type { MiniatureRecipe } from "./miniature-recipe";
import { bucketLockdown } from "./recipes/bucket-lockdown";
import { contentDeliveryGlobe } from "./recipes/content-delivery-globe";
import { cpuAlarm } from "./recipes/cpu-alarm";
import { graduationMilestones } from "./recipes/graduation-milestones";
import { infrastructureBlueprint } from "./recipes/infrastructure-blueprint";
import { isolatedDatabase } from "./recipes/isolated-database";
import { liveChat } from "./recipes/live-chat";
import { loginUnlock } from "./recipes/login-unlock";
import { mediaUpload } from "./recipes/media-upload";
import { moodJournal } from "./recipes/mood-journal";
import { orderCheckpoints } from "./recipes/order-checkpoints";
import { orderQueue } from "./recipes/order-queue";
import { productShowcase } from "./recipes/product-showcase";
import { protectedPage } from "./recipes/protected-page";
import { selfHealingCluster } from "./recipes/self-healing-cluster";
import { supportTickets } from "./recipes/support-tickets";
import { taskChecklist } from "./recipes/task-checklist";
import { tokenAccess } from "./recipes/token-access";
import { transactionAudit } from "./recipes/transaction-audit";

const recipesByProject: Readonly<Record<string, MiniatureRecipe>> = {
  "resilient-audit-batch": transactionAudit,
  "nebula-archive": mediaUpload,
  "aws-nexus": infrastructureBlueprint,
  "cloudfront-newedge": contentDeliveryGlobe,
  "aws-serverless-order-orchestrator": orderCheckpoints,
  "aws-s3-auto-remediator": bucketLockdown,
  "aws-proactive-monitoring": cpuAlarm,
  "ec2-security-landing-page": protectedPage,
  "conexao-backend-database": isolatedDatabase,
  "aws-serverless-product-catalog": productShowcase,
  "aws-resilient-order-process": orderQueue,
  "aws-high-availability-scaling": selfHealingCluster,
  chatpro: liveChat,
  tarefix: taskChecklist,
  loginfull: loginUnlock,
  "nodeauth-api": tokenAccess,
  focotcc: graduationMilestones,
  chamados: supportTickets,
  mindtrack: moodJournal,
};

/** Um projeto novo sem miniatura própria usa a da infraestrutura. */
export function getMiniatureRecipe(projectSlug: string): MiniatureRecipe {
  return recipesByProject[projectSlug] ?? infrastructureBlueprint;
}

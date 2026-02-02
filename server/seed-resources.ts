import { db } from "./db";
import { resources } from "@shared/schema";
import { objectStorageClient } from "./replit_integrations/object_storage/objectStorage";
import * as fs from "fs";
import * as path from "path";

interface DocumentInfo {
  filePath: string;
  title: string;
  description: string;
  type: "file" | "video" | "photo";
  category: string;
}

const strategicDocuments: DocumentInfo[] = [
  {
    filePath: "attached_assets/전주_발전방안-v3.0_1769989777715.pptx",
    title: "전주 발전방안 v3.0",
    description: "전주시 Global Physical AI City 발전 전략 프레젠테이션",
    type: "file",
    category: "전략문서"
  },
  {
    filePath: "attached_assets/후보자-신_공약제안_1769989777718.docx",
    title: "Physical AI City 공약 제안서",
    description: "전주시 Physical AI City 전략 구두 발표 자료 - 시장 후보자 교육용",
    type: "file",
    category: "전략문서"
  },
  {
    filePath: "attached_assets/현대자동차그룹_전북특별자치도_전략적_투자_제안서_1769989855203.docx",
    title: "현대자동차그룹 전략적 투자 제안서",
    description: "현대자동차그룹 비전 2045와 전북의 전략적 역할 - Global Physical AI Hub 제안",
    type: "file",
    category: "투자제안"
  },
  {
    filePath: "attached_assets/현대자동차그룹비전2045와전북의전략적역할재정립_최종본_1769989963700.pptx",
    title: "현대자동차그룹 비전2045 프레젠테이션",
    description: "현대자동차그룹 비전 2045와 전북의 전략적 역할 재정립 최종본",
    type: "file",
    category: "투자제안"
  },
  {
    filePath: "attached_assets/진안군_내_방산_실증_단지(약_50만_평)_1769990333862.docx",
    title: "진안군 방산 실증 단지 제안",
    description: "진안군 내 방산 실증 단지 (약 50만 평) 조성 계획",
    type: "file",
    category: "방산"
  },
  {
    filePath: "attached_assets/jinan_defense_ai_proposal_1769990333858.pptx",
    title: "진안 Defense AI 제안서 (영문)",
    description: "Jinan Defense AI Proposal - Land-to-Sea Testing Ground",
    type: "file",
    category: "방산"
  },
  {
    filePath: "attached_assets/최종-samsung_jeonbuk_hybrid_cluster_executive_briefing_20251228_1769990132421.pptx",
    title: "삼성전자 전북 하이브리드 클러스터 브리핑",
    description: "삼성전자 전북 하이브리드 클러스터 경영진 브리핑 자료",
    type: "file",
    category: "투자제안"
  },
  {
    filePath: "attached_assets/전북_미래혁신_포럼_앱_개발_1769938868968.docx",
    title: "전북 미래혁신 포럼 앱 개발 기획서",
    description: "O2O 하이브리드 정책 참여 플랫폼 개발 기획 문서",
    type: "file",
    category: "기획문서"
  },
  {
    filePath: "attached_assets/전북미래혁신정책포럼_설립전략서_최종판_1769938916651.docx",
    title: "전북 미래혁신 정책포럼 설립 전략서",
    description: "전북특별자치도 미래혁신 정책포럼 설립 전략서 최종판",
    type: "file",
    category: "전략문서"
  }
];

function getContentType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  const contentTypes: Record<string, string> = {
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".pdf": "application/pdf",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".gif": "image/gif",
    ".mp4": "video/mp4",
  };
  return contentTypes[ext] || "application/octet-stream";
}

async function seedResources() {
  console.log("Starting resource seeding...");

  const privateDir = process.env.PRIVATE_OBJECT_DIR || "";
  if (!privateDir) {
    console.error("PRIVATE_OBJECT_DIR not set. Please setup object storage first.");
    process.exit(1);
  }

  const bucketName = privateDir.split("/")[1];
  if (!bucketName) {
    console.error("Invalid PRIVATE_OBJECT_DIR format");
    process.exit(1);
  }

  console.log(`Using bucket: ${bucketName}`);
  const bucket = objectStorageClient.bucket(bucketName);

  for (const doc of strategicDocuments) {
    try {
      if (!fs.existsSync(doc.filePath)) {
        console.log(`Skipping: ${doc.filePath} (file not found)`);
        continue;
      }

      const fileName = path.basename(doc.filePath);
      const fileBuffer = fs.readFileSync(doc.filePath);
      const fileSize = fileBuffer.length;
      const contentType = getContentType(fileName);
      
      const objectName = `resources/${Date.now()}-${fileName}`;
      const objectPath = `/${bucketName}/${objectName}`;
      
      console.log(`Uploading: ${doc.title} (${(fileSize / 1024 / 1024).toFixed(2)} MB)...`);
      
      const file = bucket.file(objectName);
      await file.save(fileBuffer, {
        contentType: contentType,
        metadata: {
          originalName: fileName
        }
      });
      
      await db.insert(resources).values({
        title: doc.title,
        description: doc.description,
        type: doc.type,
        category: doc.category,
        fileName: fileName,
        fileSize: fileSize,
        contentType: contentType,
        objectPath: objectPath,
        isActive: true,
      });
      
      console.log(`✓ Added: ${doc.title}`);
    } catch (error) {
      console.error(`✗ Failed to add ${doc.title}:`, error);
    }
  }

  console.log("\nResource seeding completed!");
}

seedResources().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});

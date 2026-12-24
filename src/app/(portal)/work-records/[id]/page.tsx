"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function RecordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  useEffect(() => {
    router.replace(`/work-records/all?record=${id}`);
  }, [id, router]);
  return <p className="p-6 text-sm text-[#526459]">Opening work record…</p>;
}

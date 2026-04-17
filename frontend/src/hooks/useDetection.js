"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { detectionService } from "@/services/detection.service";

export function useDetection() {
  const queryClient = useQueryClient();
  const invalidate = () => { queryClient.invalidateQueries({ queryKey: ["history"] }); queryClient.invalidateQueries({ queryKey: ["admin-detections"] }); };

  const textMutation = useMutation({ mutationFn: detectionService.detectFakeNews, onSuccess: () => { toast.success("Text analyzed successfully"); invalidate(); }, onError: (error) => toast.error(error.message || "Analysis failed") });
  const imageMutation = useMutation({ mutationFn: detectionService.detectDeepfake, onSuccess: () => { toast.success("Image analyzed successfully"); invalidate(); }, onError: (error) => toast.error(error.message || "Image analysis failed") });

  return { textMutation, imageMutation };
}

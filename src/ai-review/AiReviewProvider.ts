import type { AiReviewInput, AiReviewResponse } from "./aiReviewTypes";

export type AiReviewProvider = {
  review(input: AiReviewInput): Promise<AiReviewResponse>;
};


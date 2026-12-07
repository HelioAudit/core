import { pr210ReviewComments } from "@/mocks/review-comments/pr-210"
import { pr482ReviewComments } from "@/mocks/review-comments/pr-482"
import { pr77ReviewComments } from "@/mocks/review-comments/pr-77"
import { pr901ReviewComments } from "@/mocks/review-comments/pr-901"
import { pr918ReviewComments } from "@/mocks/review-comments/pr-918"

export const reviewComments = [
  ...pr918ReviewComments,
  ...pr482ReviewComments,
  ...pr210ReviewComments,
  ...pr77ReviewComments,
  ...pr901ReviewComments,
]
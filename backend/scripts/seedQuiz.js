import dotenv from "dotenv";
import mongoose from "mongoose";
import QuizQuestion from "../models/QuizQuestion.model.js";
import Topic from "../models/Topic.model.js";
import User from "../models/User.model.js";

dotenv.config();

const arraysStandardMCQs = [
  {
    questionText: "What is the time complexity to access an element at index `i` in a standard contiguous array?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    correctOptionIndex: 0,
    explanation: "Arrays store elements in contiguous memory locations, so address = base_address + i * element_size is computed in O(1) time.",
    difficulty: "Easy",
  },
  {
    questionText: "What is the amortized time complexity of pushing an element to the end of a dynamic array (e.g., C++ vector / JS Array)?",
    options: ["O(n)", "O(log n)", "O(1)", "O(n^2)"],
    correctOptionIndex: 2,
    explanation: "Although occasional resizing takes O(n), doubling capacity ensures the amortized cost over n insertions is O(1).",
    difficulty: "Easy",
  },
  {
    questionText: "In Kadane's Algorithm for Maximum Subarray Sum, what happens if all elements in the array are negative?",
    options: [
      "It always returns 0",
      "It returns the largest (least negative) single element",
      "It throws an underflow error",
      "It returns the sum of the entire array",
    ],
    correctOptionIndex: 1,
    explanation: "With `currSum = Math.max(arr[i], currSum + arr[i])`, Kadane's resets at each negative number and picks the single maximum element.",
    difficulty: "Easy",
  },
  {
    questionText: "Which algorithm finds the Majority Element (> n/2 occurrences) in O(n) time and O(1) auxiliary space?",
    options: ["Kadane's Algorithm", "Boyer-Moore Voting Algorithm", "Dutch National Flag Algorithm", "Floyd's Cycle Detection"],
    correctOptionIndex: 1,
    explanation: "Boyer-Moore Voting cancels out distinct pairs in one pass, leaving the > n/2 majority candidate in O(1) space.",
    difficulty: "Easy",
  },
  {
    questionText: "What is the maximum number of elements in an array of size `n` that can appear strictly more than `⌊n / 3⌋` times?",
    options: ["1", "2", "3", "n / 3"],
    correctOptionIndex: 1,
    explanation: "If 3 elements each appeared > n/3 times, their combined count would exceed n, which is impossible. Thus at most 2 elements can qualify.",
    difficulty: "Medium",
  },
  {
    questionText: "Which technique rotates an array by K positions in-place in O(n) time and O(1) extra space?",
    options: ["Bubble Swapping", "Three-Step Reversal Algorithm", "Merge Partitioning", "Prefix Sum Shifting"],
    correctOptionIndex: 1,
    explanation: "Reversing the whole array, then the first K elements, then the remaining n - K elements rotates in O(n) time and O(1) space.",
    difficulty: "Easy",
  },
  {
    questionText: "What is the optimal time and space complexity for the Trapping Rain Water problem?",
    options: ["O(n) time, O(n) space", "O(n log n) time, O(1) space", "O(n) time, O(1) space", "O(n^2) time, O(1) space"],
    correctOptionIndex: 2,
    explanation: "Using two inward-moving pointers (`left` and `right`) with `leftMax` and `rightMax` solves Trapping Rain Water in O(n) time and O(1) space.",
    difficulty: "Hard",
  },
  {
    questionText: "In the 'Product of Array Except Self' problem without division, how do we achieve O(1) auxiliary space?",
    options: [
      "Use logarithmic addition",
      "Store prefix products in the output array and multiply by a running suffix product on the reverse pass",
      "Sort the array first",
      "Use recursion with memoization",
    ],
    correctOptionIndex: 1,
    explanation: "Storing prefix products directly in the return array and maintaining a single scalar `suffix` variable avoids extra arrays.",
    difficulty: "Medium",
  },
  {
    questionText: "How do we find the Smallest Missing Positive Integer in an unsorted array of size `n` in O(n) time and O(1) space?",
    options: [
      "Binary Search on the unsorted array",
      "Cyclic Sort placing each value `x` (1 <= x <= n) at index `x - 1`",
      "Using a HashSet of all elements",
      "Finding the array average",
    ],
    correctOptionIndex: 1,
    explanation: "Cyclic Sort places valid positive integers into their corresponding 0-based indices in O(n) swaps, then scans for the first mismatch.",
    difficulty: "Hard",
  },
  {
    questionText: "How many total contiguous subarrays exist in an array of size `n`?",
    options: ["2^n", "n!", "n * (n + 1) / 2", "n^2"],
    correctOptionIndex: 2,
    explanation: "Choosing a start index `i` and end index `j >= i` yields `n + (n-1) + ... + 1 = n(n+1)/2` non-empty subarrays.",
    difficulty: "Easy",
  },
  {
    questionText: "In how many subarrays does the element at index `i` (0-indexed) appear in an array of size `n`?",
    options: ["i * (n - i)", "(i + 1) * (n - i)", "n - i", "(i + 1) * (n - i - 1)"],
    correctOptionIndex: 1,
    explanation: "There are `(i + 1)` choices for the starting index (`0..i`) and `(n - i)` choices for the ending index (`i..n-1`).",
    difficulty: "Medium",
  },
  {
    questionText: "Which algorithm sorts an array containing only 0s, 1s, and 2s in a single pass with O(1) space?",
    options: ["Counting Sort (2 passes)", "Dutch National Flag (3-way partitioning)", "QuickSort", "Radix Sort"],
    correctOptionIndex: 1,
    explanation: "Dutch National Flag maintains `low`, `mid`, and `high` pointers to partition 0s, 1s, and 2s in a single O(n) pass.",
    difficulty: "Medium",
  },
  {
    questionText: "When finding the Maximum Circular Subarray Sum, when does `totalSum - minSubarraySum` fail?",
    options: [
      "When the array is sorted",
      "When all elements in the array are negative",
      "When K = 0",
      "When the array has duplicate numbers",
    ],
    correctOptionIndex: 1,
    explanation: "If all elements are negative, `minSubarraySum` equals `totalSum`, yielding 0 (an empty subarray), which is invalid.",
    difficulty: "Hard",
  },
  {
    questionText: "Why does the Sliding Window technique fail to directly find the longest subarray with sum `K` when the array contains negative numbers?",
    options: [
      "Prefix sums overflow",
      "Shrinking the window from the left does not monotonically decrease the window sum",
      "Sorting becomes mandatory",
      "Negative numbers cannot be hashed",
    ],
    correctOptionIndex: 1,
    explanation: "With negative numbers, removing a negative element increases the sum, breaking window monotonicity; a Prefix Sum + HashMap is required instead.",
    difficulty: "Medium",
  },
  {
    questionText: "What is the time complexity of finding an element in a Rotated Sorted Array with distinct elements?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    correctOptionIndex: 1,
    explanation: "Modified Binary Search identifies which half (`left..mid` or `mid..right`) is sorted at every step, achieving O(log n) time.",
    difficulty: "Medium",
  },
  {
    questionText: "In the Next Permutation algorithm, after swapping the pivot element with the next larger element on its right, what do we do to the suffix?",
    options: [
      "Sort it in descending order",
      "Reverse it",
      "Rotate it left by 1",
      "Leave it unchanged",
    ],
    correctOptionIndex: 1,
    explanation: "Since the suffix after the pivot was already in non-increasing order, reversing it puts it into the smallest lexicographical (ascending) order in O(n).",
    difficulty: "Medium",
  },
  {
    questionText: "Which central tendency measure minimizes the sum of absolute differences `∑ |arr[i] - X|` to equalize an array?",
    options: ["Arithmetic Mean", "Mode", "Median", "Geometric Mean"],
    correctOptionIndex: 2,
    explanation: "The median minimizes L1 distance (sum of absolute deviations), whereas the mean minimizes squared error.",
    difficulty: "Medium",
  },
  {
    questionText: "How do we count subarrays with exact `K` distinct elements in O(n) time?",
    options: [
      "atMost(K) - atMost(K - 1)",
      "atMost(K) + atMost(K - 1)",
      "Binary search on K",
      "Single pass with one hash map",
    ],
    correctOptionIndex: 0,
    explanation: "Subtracting subarrays with at most `K - 1` distinct elements from those with at most `K` leaves subarrays with exact `K` distinct elements.",
    difficulty: "Hard",
  },
  {
    questionText: "What data structure is used to find the Smallest Range covering at least one element from each of `K` sorted lists?",
    options: ["Stack", "Min-Heap (Priority Queue) of size K", "Union-Find", "Trie"],
    correctOptionIndex: 1,
    explanation: "A Min-Heap of size K tracks the current minimum across all K lists alongside a running `max` variable in O(N log K) time.",
    difficulty: "Hard",
  },
  {
    questionText: "In the 'Three Great Candidates' problem (max product of 3 numbers), why do we check `min1 * min2 * max1`?",
    options: [
      "To avoid overflow",
      "Because two large negative numbers multiply to a large positive number",
      "Because zeroes are ignored",
      "Only when the array is sorted descending",
    ],
    correctOptionIndex: 1,
    explanation: "Two negative numbers with large magnitudes produce a positive product that, paired with the largest positive number, can beat the top 3 positives.",
    difficulty: "Easy",
  },
  {
    questionText: "What is the time complexity of the Meet-in-the-Middle approach for Closest Subsequence Sum on an array of size `n`?",
    options: ["O(2^n)", "O(n * 2^(n/2))", "O(n^2)", "O(n log n)"],
    correctOptionIndex: 1,
    explanation: "Splitting the array into two halves of size `n/2` generates `2^(n/2)` sums each, sorted and queried via binary search in O(n * 2^(n/2)).",
    difficulty: "Hard",
  },
  {
    questionText: "Why are arrays generally faster to iterate over than linked lists of the same size in modern CPUs?",
    options: [
      "Arrays have smaller asymptotic time complexity",
      "Spatial locality and CPU cache line prefetching",
      "Linked lists use more CPU registers",
      "Arrays don't use pointers",
    ],
    correctOptionIndex: 1,
    explanation: "Contiguous memory allows CPU caches to prefetch adjacent elements in cache lines, avoiding cache misses caused by pointer chasing.",
    difficulty: "Easy",
  },
  {
    questionText: "In the 'Maximum Product Subarray' problem, why do we maintain both `maxSoFar` and `minSoFar`?",
    options: [
      "To handle duplicate elements",
      "Multiplying by a negative number turns the smallest negative product into the largest positive product",
      "To prevent division by zero",
      "To find the subarray indices",
    ],
    correctOptionIndex: 1,
    explanation: "A negative element flips signs, so the most negative product (`minSoFar`) can become the new maximum product.",
    difficulty: "Medium",
  },
  {
    questionText: "Given a sorted array of positive integers, if we can form all sums in `[1, res - 1]` and the next element `arr[i] > res`, what is the smallest non-representable sum?",
    options: ["arr[i] - res", "res", "res + 1", "arr[i] + 1"],
    correctOptionIndex: 1,
    explanation: "Since all remaining elements are `>= arr[i] > res`, no subset can sum to `res`, making `res` the smallest non-representable positive integer.",
    difficulty: "Hard",
  },
  {
    questionText: "In the 'Stock Buy and Sell – Multiple Transactions' problem, what is the optimal greedy strategy?",
    options: [
      "Buy at global minimum and sell at global maximum",
      "Add `prices[i] - prices[i - 1]` whenever `prices[i] > prices[i - 1]`",
      "Buy every alternate day",
      "Only buy when price drops twice in a row",
    ],
    correctOptionIndex: 1,
    explanation: "Capturing every positive daily gain is mathematically equivalent to buying at every local valley and selling at every local peak.",
    difficulty: "Easy",
  },
];

const seedAllTopicsQuiz = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const author =
      (await User.findOne({ role: "admin" })) ||
      (await User.findOne({ role: "creator" }));
    const topics = await Topic.find({});

    if (!author || topics.length === 0) {
      console.error("❌ Admin or Topics missing.");
      process.exit(1);
    }

    let inserted = 0;

    for (const topic of topics) {
      const isArrays = topic.title.trim().toLowerCase().includes("array");

      if (isArrays) {
        const deleted = await QuizQuestion.deleteMany({ topic: topic._id });
        console.log(
          `🧹 Cleared ${deleted.deletedCount} old quiz questions for topic: "${topic.title}"`
        );
      }

      const questionsToInsert = isArrays
        ? arraysStandardMCQs
        : [
            {
              questionText: `In technical interviews, what is the primary focus when optimizing ${topic.title} solutions?`,
              options: [
                "Minimizing Time and Space Complexity",
                "Writing the longest possible code",
                "Avoiding edge-case checks",
                "Using global variables everywhere",
              ],
              correctOptionIndex: 0,
              explanation: `Optimal Time and Space complexity along with clean edge-case handling is evaluated first for ${topic.title}.`,
              difficulty: "Easy",
            },
            {
              questionText: `Which approach is best before jumping into coding a ${topic.title} problem during an interview?`,
              options: [
                "Start typing immediately without clarifying constraints",
                "Discuss brute-force first, analyze complexity, then optimize",
                "Memorize variable names only",
                "Skip dry-running with sample inputs",
              ],
              correctOptionIndex: 1,
              explanation:
                "Explaining brute-force to optimal progression demonstrates structured problem-solving skills to interviewers.",
              difficulty: "Medium",
            },
            {
              questionText: `What should you always verify after writing an algorithm for ${topic.title}?`,
              options: [
                "Boundary/edge cases (empty input, single element, duplicates)",
                "Only the first test case",
                "Desktop wallpaper settings",
                "File folder color",
              ],
              correctOptionIndex: 0,
              explanation:
                "Most online assessments and interview rejections happen due to unhandled boundary and edge cases.",
              difficulty: "Easy",
            },
          ];

      let topicInserted = 0;
      for (const mcq of questionsToInsert) {
        const exists = await QuizQuestion.findOne({
          topic: topic._id,
          questionText: mcq.questionText,
        });
        if (!exists) {
          await QuizQuestion.create({
            subject: topic.subject,
            topic: topic._id,
            creator: author._id,
            ...mcq,
            approvalStatus: "approved",
          });
          inserted++;
          topicInserted++;
        }
      }

      if (isArrays) {
        console.log(
          `✅ Inserted ${topicInserted} standard interview MCQs into "${topic.title}"!`
        );
      }
    }

    console.log(
      `🎉 Seeded ${inserted} total quiz questions across ${topics.length} topics!`
    );
    process.exit(0);
  } catch (err) {
    console.error("❌ Quiz Seed Error:", err);
    process.exit(1);
  }
};

seedAllTopicsQuiz();
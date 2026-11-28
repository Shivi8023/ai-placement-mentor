import dotenv from "dotenv";
import mongoose from "mongoose";
import Content from "../models/Content.model.js";
import Subject from "../models/Subject.model.js";
import Topic from "../models/Topic.model.js";
import User from "../models/User.model.js";

dotenv.config();

const arrayInterviewQuestions = [
  // --- EASY (18 Problems) ---
  {
    difficulty: "Easy",
    title: "Second Largest Element",
    question: "Find the second largest distinct element in an unsorted array in a single traversal.",
    answer:
      "Maintain two variables `largest = -Infinity` and `secondLargest = -Infinity`. Traverse once: if `arr[i] > largest`, set `secondLargest = largest` and `largest = arr[i]`; else if `arr[i] > secondLargest && arr[i] !== largest`, set `secondLargest = arr[i]`.",
    explanation: "Single linear scan without sorting runs in O(n) time and O(1) auxiliary space.",
    commonMistakes: "Forgetting to check `arr[i] !== largest`, which fails when the maximum element appears multiple times.",
  },
  {
    difficulty: "Easy",
    title: "Third Largest Element",
    question: "Find the third largest distinct element in an array without sorting.",
    answer:
      "Track `first`, `second`, and `third` initialized to `-Infinity`. For each distinct element, cascade updates down from `first` -> `second` -> `third`.",
    explanation: "Avoids O(n log n) sorting overhead; runs in O(n) time and O(1) space.",
    commonMistakes: "Not handling arrays with fewer than 3 distinct elements.",
  },
  {
    difficulty: "Easy",
    title: "Reverse an Array",
    question: "Reverse an array in-place without using extra memory.",
    answer:
      "Use Two Pointers (`left = 0`, `right = n - 1`). Swap `arr[left]` and `arr[right]`, then increment `left` and decrement `right` while `left < right`.",
    explanation: "O(n) time (n/2 swaps) and O(1) auxiliary space.",
    commonMistakes: "Looping till `n` instead of `n/2`, which reverses the array twice back to original.",
  },
  {
    difficulty: "Easy",
    title: "Reverse Array in Groups",
    question: "Given an array and an integer K, reverse every sub-array group of size K.",
    answer:
      "Iterate `i` from `0` to `n - 1` with step `K`. For each window, set `left = i` and `right = Math.min(i + K - 1, n - 1)` and swap inward.",
    explanation: "Each element is visited at most once: O(n) time and O(1) space.",
    commonMistakes: "Index out-of-bounds on the last chunk when `n` is not divisible by `K`.",
  },
  {
    difficulty: "Easy",
    title: "Rotate Array",
    question: "Rotate an array to the right by K steps in O(1) extra space.",
    answer:
      "Apply the Reversal Algorithm (`K = K % n`): (1) Reverse the entire array `0..n-1`, (2) Reverse first `K` elements `0..K-1`, (3) Reverse remaining `K..n-1`.",
    explanation: "Three in-place reversals take O(n) time and O(1) space.",
    commonMistakes: "Forgetting `K = K % n` when `K >= n`.",
  },
  {
    difficulty: "Easy",
    title: "Three Great Candidates",
    question: "Find the maximum product of a triplet (three elements) in an array that may contain negative numbers.",
    answer:
      "The maximum product is `Math.max(max1 * max2 * max3, min1 * min2 * max1)`. Find the 3 largest and 2 smallest numbers in one pass.",
    explanation: "Two negative numbers multiplied with the largest positive number can exceed three positive numbers. O(n) time, O(1) space.",
    commonMistakes: "Only checking the product of the top 3 largest elements and ignoring negative pairs.",
  },
  {
    difficulty: "Easy",
    title: "Max Consecutive Ones",
    question: "Given a binary array, find the maximum number of consecutive 1s.",
    answer:
      "Maintain `count` and `maxCount`. Increment `count` on `1`, reset `count = 0` on `0`, and update `maxCount = Math.max(maxCount, count)`.",
    explanation: "Single linear scan: O(n) time and O(1) space.",
    commonMistakes: "Forgetting to update `maxCount` if the longest streak ends at the last index.",
  },
  {
    difficulty: "Easy",
    title: "Move All Zeroes To End",
    question: "Move all zeroes in an array to the end while maintaining the relative order of non-zero elements.",
    answer:
      "Use a write pointer `pos = 0`. Traverse the array; whenever `arr[i] !== 0`, swap `arr[pos]` with `arr[i]` and increment `pos`.",
    explanation: "In-place stable partitioning in O(n) time and O(1) space.",
    commonMistakes: "Sorting the array, which breaks the relative order of non-zero elements.",
  },
  {
    difficulty: "Easy",
    title: "Wave Array",
    question: "Rearrange a sorted (or unsorted) array into a wave-like pattern: `arr[0] >= arr[1] <= arr[2] >= arr[3]...`",
    answer:
      "Traverse even indices `i = 0, 2, 4...`. If `i > 0 && arr[i] < arr[i-1]`, swap them; if `i < n - 1 && arr[i] < arr[i+1]`, swap them.",
    explanation: "Single pass O(n) time and O(1) space without needing prior sorting.",
    commonMistakes: "Sorting first (O(n log n)) when O(n) adjacent swaps already solve it.",
  },
  {
    difficulty: "Easy",
    title: "Plus One",
    question: "Given a non-empty array of digits representing a non-negative integer, increment the integer by one.",
    answer:
      "Traverse from right (`n - 1`) to `0`. If `digits[i] < 9`, increment `digits[i]` and return immediately. Otherwise set `digits[i] = 0`. If loop ends, prepend `1` (`[1, ...digits]`).",
    explanation: "Worst case (e.g., `[9,9,9]`) takes O(n) time; average case takes O(1) time.",
    commonMistakes: "Converting the array to a JS `Number`/`Int`, causing integer overflow for large arrays.",
  },
  {
    difficulty: "Easy",
    title: "Stock Buy and Sell – One Transaction",
    question: "Maximize profit by choosing a single day to buy one stock and a future day to sell it.",
    answer:
      "Track `minPrice` seen so far and `maxProfit = Math.max(maxProfit, price - minPrice)` as you iterate left to right.",
    explanation: "Greedy single pass: O(n) time and O(1) space.",
    commonMistakes: "Selling before buying (picking global max minus global min regardless of index order).",
  },
  {
    difficulty: "Easy",
    title: "Stock Buy and Sell – Multiple Transactions",
    question: "Maximize profit when you can complete as many buy/sell transactions as you like (holding at most 1 share at a time).",
    answer:
      "Sum every positive upward slope: whenever `prices[i] > prices[i - 1]`, add `prices[i] - prices[i - 1]` to `totalProfit`.",
    explanation: "Valley-peak greedy accumulation runs in O(n) time and O(1) space.",
    commonMistakes: "Overcomplicating with DP when unlimited transactions reduce to summing adjacent increases.",
  },
  {
    difficulty: "Easy",
    title: "Remove Duplicates from Sorted Array",
    question: "Remove duplicates in-place from a sorted array and return the count of unique elements.",
    answer:
      "Use slow pointer `k = 1`. For `i = 1` to `n - 1`, if `nums[i] !== nums[i - 1]`, set `nums[k++] = nums[i]`. Return `k`.",
    explanation: "Two-pointer technique: O(n) time and O(1) space.",
    commonMistakes: "Using a `Set`, which violates the O(1) auxiliary space constraint.",
  },
  {
    difficulty: "Easy",
    title: "Alternate Positive Negative",
    question: "Rearrange an array of positive and negative numbers so they appear alternately while preserving relative order.",
    answer:
      "Separate positive and negative elements into two arrays, then merge them alternately into the original array, appending any leftovers at the end.",
    explanation: "Preserves relative stability in O(n) time and O(n) space.",
    commonMistakes: "Assuming equal counts of positive and negative numbers.",
  },
  {
    difficulty: "Easy",
    title: "Array Leaders",
    question: "Find all leaders in an array. An element is a leader if it is greater than or equal to all elements to its right.",
    answer:
      "Traverse from right (`n - 1`) to `0`, keeping `maxFromRight`. Whenever `arr[i] >= maxFromRight`, record `arr[i]` and update `maxFromRight`.",
    explanation: "Right-to-left scan avoids nested loops: O(n) time and O(1) extra space.",
    commonMistakes: "Returning leaders in reverse order without reversing the collected list at the end.",
  },
  {
    difficulty: "Easy",
    title: "Missing and Repeating in Array",
    question: "Given an unsorted array of size `n` with numbers from `1` to `n`, one number is missing and one occurs twice. Find both.",
    answer:
      "Use index negation (`arr[Math.abs(x) - 1] *= -1` to spot the repeating element) or algebraic sum/sum-of-squares equations (`S - Sn` and `S2 - S2n`).",
    explanation: "Mathematical / sign-marking method solves in O(n) time and O(1) space.",
    commonMistakes: "Integer overflow in `n*(n+1)*(2n+1)/6` if not using `BigInt` or `long long`.",
  },
  {
    difficulty: "Easy",
    title: "Missing Ranges of Numbers",
    question: "Given a sorted unique integer array and bounds `[lower, upper]`, return the smallest sorted list of missing ranges.",
    answer:
      "Compare `prev = lower - 1` with each `curr` (ending at `upper + 1`). If `curr - prev >= 2`, add range `[prev + 1, curr - 1]`.",
    explanation: "Single linear pass using sentinel bounds: O(n) time and O(1) extra space.",
    commonMistakes: "Off-by-one errors at `lower` and `upper` boundaries.",
  },
  {
    difficulty: "Easy",
    title: "Sum of all Subarrays",
    question: "Compute the sum of all possible subarrays of an array of size `n`.",
    answer:
      "Contribution technique: element `arr[i]` appears in `(i + 1) * (n - i)` subarrays. Sum `arr[i] * (i + 1) * (n - i)` for all `i`.",
    explanation: "Reduces O(n^2) brute-force enumeration down to O(n) time and O(1) space.",
    commonMistakes: "Generating all subarrays with nested loops, causing Time Limit Exceeded (TLE).",
  },

  // --- MEDIUM (20 Problems) ---
  {
    difficulty: "Medium",
    title: "Next Permutation",
    question: "Rearrange numbers into the lexicographically next greater permutation in-place.",
    answer:
      "(1) Find rightmost pivot `i` where `nums[i] < nums[i+1]`. (2) If none, reverse whole array. (3) Else find rightmost `j > i` with `nums[j] > nums[i]`, swap `nums[i]` and `nums[j]`, then reverse suffix `i+1..n-1`.",
    explanation: "O(n) time and O(1) in-place memory.",
    commonMistakes: "Sorting the suffix instead of reversing it (the suffix is already descending).",
  },
  {
    difficulty: "Medium",
    title: "Majority Element",
    question: "Find the element appearing more than `⌊n / 2⌋` times in O(n) time and O(1) space.",
    answer:
      "Boyer-Moore Voting Algorithm: maintain `candidate` and `count`. Increment `count` if `num === candidate`, decrement otherwise; reset `candidate = num` when `count === 0`.",
    explanation: "Pairwise cancellation guarantees the majority element survives in O(n) time and O(1) space.",
    commonMistakes: "Skipping the verification pass when the problem does not guarantee a majority element exists.",
  },
  {
    difficulty: "Medium",
    title: "Majority Element II",
    question: "Find all elements that appear more than `⌊n / 3⌋` times.",
    answer:
      "Extended Boyer-Moore Voting with 2 candidates (`cand1, cand2`) and 2 counters (`cnt1, cnt2`), followed by a second pass to verify both counts > `⌊n / 3⌋`.",
    explanation: "At most 2 elements can exceed `n/3` frequency. Runs in O(n) time and O(1) space.",
    commonMistakes: "Not checking `num === cand1` / `num === cand2` before checking `cnt1 === 0` / `cnt2 === 0`, causing duplicate candidates.",
  },
  {
    difficulty: "Medium",
    title: "Minimize the Heights II",
    question: "Modify every tower height by either `+K` or `-K` (no negative heights allowed) to minimize the difference between tallest and shortest towers.",
    answer:
      "Sort the array. Initial `ans = arr[n-1] - arr[0]`. For each split `i` (`1..n-1`), if `arr[i] >= K`, compute `minH = Math.min(arr[0] + K, arr[i] - K)` and `maxH = Math.max(arr[n-1] - K, arr[i-1] + K)`.",
    explanation: "Sorting + greedy partition runs in O(n log n) time and O(1) space.",
    commonMistakes: "Allowing `arr[i] - K < 0` when negative tower heights are disallowed.",
  },
  {
    difficulty: "Medium",
    title: "Maximum Subarray Sum",
    question: "Find the contiguous subarray with the largest sum (Kadane's Algorithm).",
    answer:
      "Maintain `currSum = Math.max(arr[i], currSum + arr[i])` and `maxSum = Math.max(maxSum, currSum)` across the array.",
    explanation: "Classic Dynamic Programming / Greedy optimal O(n) time and O(1) space.",
    commonMistakes: "Initializing `maxSum = 0` instead of `arr[0]`, failing when all elements are negative.",
  },
  {
    difficulty: "Medium",
    title: "Maximum Product Subarray",
    question: "Find a contiguous subarray that has the largest product.",
    answer:
      "Track both `maxProd` and `minProd` at each index (because a negative number flips min to max), or compute prefix & suffix products resetting on `0`.",
    explanation: "Handles negative numbers and zeroes cleanly in O(n) time and O(1) space.",
    commonMistakes: "Only tracking `maxProd` and losing the most negative product before multiplying by another negative.",
  },
  {
    difficulty: "Medium",
    title: "Product of Array Except Self",
    question: "Return an array `output` where `output[i]` equals the product of all elements except `nums[i]` without using division.",
    answer:
      "First pass left-to-right stores prefix products in `output[i]`. Second pass right-to-left multiplies `output[i]` by a running `suffix` product.",
    explanation: "O(n) time and O(1) auxiliary space (excluding output array).",
    commonMistakes: "Using total product divided by `nums[i]`, which crashes on zeroes.",
  },
  {
    difficulty: "Medium",
    title: "Subarrays with Product Less Than K",
    question: "Count the number of contiguous subarrays where the product of all elements is strictly less than `K`.",
    answer:
      "Variable Sliding Window (`left = 0`, `prod = 1`): multiply `prod *= nums[right]`; while `prod >= K`, divide `prod /= nums[left++]`. Add `right - left + 1` to count.",
    explanation: "Each new right endpoint adds `right - left + 1` valid subarrays in O(n) time and O(1) space.",
    commonMistakes: "Not handling `K <= 1` up front (answer is immediately `0` for positive integers).",
  },
  {
    difficulty: "Medium",
    title: "Split Into Three Equal Sum Segments",
    question: "Determine if an array can be partitioned into three non-empty contiguous parts with equal sums.",
    answer:
      "Check if `totalSum % 3 === 0`. Scan once accumulating `prefixSum`: count how many times `prefixSum === totalSum / 3` occurs before the last index.",
    explanation: "O(n) time and O(1) space.",
    commonMistakes: "Failing when `totalSum === 0` and there are 4 or more zero-sum boundaries (need at least 2 cuts before `n - 1`).",
  },
  {
    difficulty: "Medium",
    title: "Maximum Consecutive 1s After Flipping 0s",
    question: "Given a binary array and an integer `K`, find the maximum consecutive 1s if you can flip at most `K` zeroes.",
    answer:
      "Sliding Window: expand `right`, increment `zeroCount` on `0`. While `zeroCount > K`, shrink `left` (decrementing `zeroCount` if `arr[left] === 0`). Track max window `right - left + 1`.",
    explanation: "O(n) time and O(1) space.",
    commonMistakes: "Actually mutating the input array instead of maintaining a virtual window counter.",
  },
  {
    difficulty: "Medium",
    title: "Last Moment Before Ants Fall Out of Plank",
    question: "Ants walk left or right on a plank of length `n` at 1 unit/sec and reverse direction on collision. Find when the last ant falls off.",
    answer:
      "Elastic collisions between identical ants are equivalent to ants passing right through each other! Answer is `Math.max(max(leftPositions), n - min(rightPositions))`.",
    explanation: "Key insight eliminates simulation completely: O(n) time and O(1) space.",
    commonMistakes: "Simulating step-by-step collisions in O(n^2) time.",
  },
  {
    difficulty: "Medium",
    title: "Find 0 with Farthest 1s in a Binary",
    question: "Find an empty seat (`0`) in a binary row that maximizes the distance to the closest occupied seat (`1`).",
    answer:
      "Compute max distance among three cases: leading zeroes before the first `1`, trailing zeroes after the last `1`, and `Math.floor(gap / 2)` for internal zero gaps.",
    explanation: "Single pass tracking `lastOneIndex` gives O(n) time and O(1) space.",
    commonMistakes: "Dividing leading or trailing zero counts by 2 (edges only have a neighbor on one side).",
  },
  {
    difficulty: "Medium",
    title: "Intersection of Interval Lists",
    question: "Given two lists of closed, disjoint, sorted intervals, return their intersection.",
    answer:
      "Two Pointers `i = 0, j = 0`: `start = Math.max(A[i][0], B[j][0])`, `end = Math.min(A[i][1], B[j][1])`. If `start <= end`, push `[start, end]`. Advance whichever interval ends earlier.",
    explanation: "O(m + n) linear merge pass.",
    commonMistakes: "Advancing both pointers simultaneously when only one interval has finished.",
  },
  {
    difficulty: "Medium",
    title: "Rearrange Array Elements by Sign",
    question: "Given equal numbers of positive and negative integers, rearrange them into alternating `+ - + -` order preserving relative order.",
    answer:
      "Create result array `ans`; use `posIdx = 0` and `negIdx = 1`, placing positive numbers at `posIdx += 2` and negatives at `negIdx += 2`.",
    explanation: "Single-pass placement in O(n) time and O(n) space.",
    commonMistakes: "Trying to do it in-place with O(1) space while preserving relative order (which requires O(n^2) shifts).",
  },
  {
    difficulty: "Medium",
    title: "Meeting Scheduler for Two Persons",
    question: "Given availability slots of two people and a `duration`, find the earliest overlapping time slot of at least `duration`.",
    answer:
      "Sort both slot lists by start time. Use two pointers: check overlap `Math.min(end1, end2) - Math.max(start1, start2) >= duration`. Otherwise advance the slot that ends earlier.",
    explanation: "O(m log m + n log n) time and O(1) extra space.",
    commonMistakes: "Assuming input slot lists are already sorted.",
  },
  {
    difficulty: "Medium",
    title: "Longest Mountain Subarray",
    question: "Return the length of the longest contiguous subarray that strictly increases to a peak and then strictly decreases.",
    answer:
      "Iterate `i` from `1` to `n - 2`. Whenever `arr[i-1] < arr[i] && arr[i] > arr[i+1]` (a peak), expand `left` and `right` outward while strictly decreasing, then jump `i = right`.",
    explanation: "Each element is visited at most twice: O(n) time and O(1) space.",
    commonMistakes: "Counting strictly increasing or strictly decreasing arrays without both slopes present.",
  },
  {
    difficulty: "Medium",
    title: "Transform and Sort Array",
    question: "Given a sorted array and quadratic `f(x) = ax^2 + bx + c`, return the sorted array of `f(x)` values in O(n) time.",
    answer:
      "A parabola is monotonic from both ends toward the vertex. Use Two Pointers (`left = 0, right = n - 1`): if `a >= 0`, fill output from right-to-left picking larger `f(x)`; if `a < 0`, fill left-to-right picking smaller `f(x)`.",
    explanation: "Avoids O(n log n) re-sorting by exploiting parabola convexity: O(n) time.",
    commonMistakes: "Forgetting the `a === 0` linear case (handled naturally by `a >= 0`).",
  },
  {
    difficulty: "Medium",
    title: "Minimum Swaps To Group All Ones",
    question: "Given a binary array, find the minimum number of swaps required to group all `1`s together anywhere in the array.",
    answer:
      "Let `totalOnes` be the count of `1`s. Use a fixed Sliding Window of size `totalOnes` to find the window containing the maximum `1`s (`maxOnesInWindow`). Answer = `totalOnes - maxOnesInWindow`.",
    explanation: "O(n) time and O(1) space.",
    commonMistakes: "Not handling `totalOnes === 0` or `1` (where 0 swaps are needed).",
  },
  {
    difficulty: "Medium",
    title: "Minimum Moves To Equalize Array",
    question: "Find minimum operations (increment or decrement an element by 1) to make all array elements equal.",
    answer:
      "Sort the array and pick the median `arr[Math.floor(n / 2)]`. Sum `Math.abs(arr[i] - median)` for all elements.",
    explanation: "The median minimizes the sum of L1 (absolute) deviations: O(n log n) time.",
    commonMistakes: "Converging to the mean instead of the median (mean minimizes squared error, not absolute moves).",
  },
  {
    difficulty: "Medium",
    title: "Minimum Indices To Equal Even-Odd Sums",
    question: "Count indices whose removal leaves the sum of even-indexed elements equal to the sum of odd-indexed elements.",
    answer:
      "Removing index `i` flips parity of all elements after `i`. Maintain prefix even/odd sums and suffix even/odd sums; check `prefixEven + suffixOdd === prefixOdd + suffixEven`.",
    explanation: "O(n) time and O(1) space using running prefix/suffix sums.",
    commonMistakes: "Recomputing sums from scratch for every index removal in O(n^2) time.",
  },

  // --- HARD (10 Problems) ---
  {
    difficulty: "Hard",
    title: "Trapping Rain Water",
    question: "Given `n` non-negative integers representing an elevation map, compute how much water can be trapped after raining.",
    answer:
      "Optimal Two Pointers (`left = 0, right = n - 1`, `leftMax = 0, rightMax = 0`): always advance the side with the smaller height, adding `leftMax - height[left]` or `rightMax - height[right]`.",
    explanation: "Improves space from O(n) prefix/suffix arrays down to O(1) space in O(n) time.",
    commonMistakes: "Using `Math.max` instead of `Math.min(leftMax, rightMax)` when calculating trapped water at an index.",
  },
  {
    difficulty: "Hard",
    title: "Maximum Circular Subarray Sum",
    question: "Find the maximum possible sum of a non-empty subarray of a circular integer array.",
    answer:
      "Compute `maxNormal` (standard Kadane's) and `minSubarray` (inverted Kadane's) plus `totalSum`. If `maxNormal < 0`, return `maxNormal`; else return `Math.max(maxNormal, totalSum - minSubarray)`.",
    explanation: "A wrapping subarray equals total sum minus the minimum middle subarray: O(n) time and O(1) space.",
    commonMistakes: "Returning `totalSum - minSubarray` (= 0) when all array elements are negative.",
  },
  {
    difficulty: "Hard",
    title: "Smallest Missing Positive Number",
    question: "Find the smallest positive integer (`>= 1`) missing from an unsorted integer array in O(n) time and O(1) space.",
    answer:
      "Cyclic Sort: place every value `x` in range `1..n` at index `x - 1` via swaps (`while (arr[i] >= 1 && arr[i] <= n && arr[arr[i]-1] !== arr[i])`). Then return first index `i` where `arr[i] !== i + 1`.",
    explanation: "Each swap puts at least one number in its final home: O(n) time and O(1) space.",
    commonMistakes: "Infinite loop when duplicate values are swapped without checking `arr[arr[i] - 1] !== arr[i]`.",
  },
  {
    difficulty: "Hard",
    title: "Jump Game",
    question: "Given an array where `nums[i]` is max jump length at index `i`, determine if you can reach the last index.",
    answer:
      "Greedy Reachability: track `maxReach = 0`. At index `i`, if `i > maxReach`, return `false`; update `maxReach = Math.max(maxReach, i + nums[i])`.",
    explanation: "O(n) time and O(1) space.",
    commonMistakes: "Using O(n^2) DP when a single greedy farthest-reach pointer suffices.",
  },
  {
    difficulty: "Hard",
    title: "Closest Subsequence Sum",
    question: "Given an array (`n <= 40`) and `goal`, pick a subsequence whose sum minimizes `Math.abs(sum - goal)`.",
    answer:
      "Meet-in-the-Middle: split array into two halves of size `n/2`, generate all `2^(n/2)` subset sums for each half, sort the second half, and binary search `goal - leftSum`.",
    explanation: "Reduces O(2^40) brute force down to O(n * 2^(n/2)) time.",
    commonMistakes: "Trying standard 0/1 Knapsack DP when array values can be large negative/positive numbers (`10^7`).",
  },
  {
    difficulty: "Hard",
    title: "Smallest Non-Representable Sum in Array",
    question: "Given a sorted array of positive integers, find the smallest positive integer that cannot be represented as the sum of any subset.",
    answer:
      "Initialize `res = 1`. Traverse sorted array: if `arr[i] <= res`, we can form all sums up to `res + arr[i] - 1`, so update `res += arr[i]`; else break and return `res`.",
    explanation: "Greedy invariant proof runs in O(n) time (after sorting) and O(1) space.",
    commonMistakes: "Generating all subsets in O(2^n) time instead of maintaining the reachable prefix bound `res`.",
  },
  {
    difficulty: "Hard",
    title: "Smallest Range Having Elements From K Lists",
    question: "Given `K` sorted integer lists, find the smallest range `[a, b]` that includes at least one number from each of the `K` lists.",
    answer:
      "Push the first element of each list into a Min-Heap while tracking `currMax`. Pop `minVal`, update best range `currMax - minVal`, and push the next element from that same list.",
    explanation: "O(N log K) time (where N is total elements across K lists) and O(K) heap space.",
    commonMistakes: "Not terminating immediately as soon as any one of the `K` lists is exhausted.",
  },
  {
    difficulty: "Hard",
    title: "Count Subarrays with K Distinct Elements",
    question: "Return the number of contiguous subarrays with exact `K` distinct integers.",
    answer:
      "Use the identity: `exactK(nums, K) = atMostK(nums, K) - atMostK(nums, K - 1)`, where `atMostK` uses a standard frequency-map Sliding Window.",
    explanation: "Converts a tricky non-monotonic window constraint into two O(n) sliding windows.",
    commonMistakes: "Trying to count exact `K` distinct in a single sliding window (fails when shrinking left drops valid subarrays).",
  },
  {
    difficulty: "Hard",
    title: "Next Smallest Palindrome",
    question: "Given a number represented as an array of digits, find the next smallest palindrome strictly greater than it.",
    answer:
      "Mirror left half onto right half. If mirrored > original, return it. Otherwise increment the middle digit(s) propagating carry outward, and re-mirror left to right (handle all-9s case `99 -> 101`).",
    explanation: "O(n) time and O(1) extra space.",
    commonMistakes: "Forgetting the all-9s edge case (e.g., `[9, 9, 9]` becomes `[1, 0, 0, 1]`).",
  },
  {
    difficulty: "Hard",
    title: "Maximum Sum Among All Rotations",
    question: "Find the maximum value of `∑ i * arr[i]` among all possible clockwise/counter-clockwise rotations of an array.",
    answer:
      "Compute initial `currVal = ∑ i * arr[i]` and `arrSum`. Each rotation updates `nextVal = currVal + arrSum - n * arr[n - 1 - k]` in O(1) time.",
    explanation: "Mathematical recurrence eliminates O(n^2) rotation simulation: O(n) time and O(1) space.",
    commonMistakes: "Actually rotating the array `n` times in O(n^2) time.",
  },
];

const seedSampleContent = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB for seeding sample study content...");

    const author =
      (await User.findOne({ role: "admin" })) ||
      (await User.findOne({ role: "creator" }));

    if (!author) {
      console.error("❌ No Admin or Creator found! Please seed admin user first.");
      process.exit(1);
    }

    const subjects = await Subject.find({});
    const topics = await Topic.find({});

    if (subjects.length === 0 || topics.length === 0) {
      console.error("❌ No Subjects or Topics found! Run subject seed script first.");
      process.exit(1);
    }

    const findTopic = (keyword) =>
      topics.find((t) => t.title.toLowerCase().includes(keyword.toLowerCase()));

    const sampleItems = [];

    // --- 1. DSA -> Arrays (Complete Showcase Topic: Notes + Full Lecture + 48 Interview Questions) ---
    const arraysTopic = findTopic("array");
    if (arraysTopic) {
      // Purana Arrays content clean karein taaki demo topic bilkul clean & complete rahe
      await Content.deleteMany({ topic: arraysTopic._id });

      // (A) GFG-Quality Master Notes
      sampleItems.push({
        title: "Arrays Complete Master Notes — Memory, Complexity & Interview Patterns",
        description:
          "GFG-structured revision guide covering contiguous memory layout, time/space complexities, Two Pointers, Sliding Window, Prefix Sum, Kadane's Algorithm, and Boyer-Moore Voting.",
        type: "notes",
        subject: arraysTopic.subject,
        topic: arraysTopic._id,
        creator: author._id,
        difficulty: "Easy",
        approvalStatus: "approved",
        publishedAt: new Date(),
        contentData: {
          notesBody: `1. WHAT IS AN ARRAY? (CORE & MEMORY LAYOUT)
An array is a linear data structure that stores elements of the same data type in contiguous memory locations. Because memory is contiguous, any element at index 'i' can be accessed in O(1) constant time using:
Address(arr[i]) = Base_Address + (i × Size_of_Element)
This spatial locality also makes arrays significantly faster than linked lists due to CPU cache line prefetching.

2. TIME & SPACE COMPLEXITY CHEAT-SHEET
• Random Access by Index: O(1)
• Search (Unsorted Array): O(N)
• Search (Sorted Array — Binary Search): O(log N)
• Insert / Delete at End (Dynamic Array): O(1) Amortized
• Insert / Delete at Beginning or Middle: O(N) due to element shifting
• Auxiliary Space: O(1) for in-place pointer algorithms

3. TOP 5 INTERVIEW PATTERNS IN ARRAYS
• Pattern 1 — Two Pointers:
  - Opposite Ends (left = 0, right = n - 1): Reverse Array, Two Sum Sorted, Container With Most Water, Trapping Rain Water.
  - Fast & Slow Pointers: Remove Duplicates from Sorted Array, Move All Zeroes to End.
• Pattern 2 — Sliding Window:
  - Fixed Window (size K): Maximum Sum Subarray of Size K, Minimum Swaps to Group All 1s.
  - Variable Window: Subarrays with Product < K, Max Consecutive 1s After Flipping K Zeroes.
• Pattern 3 — Prefix & Suffix Precomputation:
  - Prefix Sum answers range sum queries in O(1): sum(L, R) = prefix[R] - prefix[L - 1].
  - Prefix & Suffix Products solve 'Product of Array Except Self' without division in O(N).
• Pattern 4 — Kadane's Algorithm (DP / Greedy):
  - Tracks local maximum subarray ending at index 'i': currMax = max(arr[i], currMax + arr[i]).
• Pattern 5 — Boyer-Moore Voting & Cyclic Sort:
  - Voting finds > N/2 or > N/3 majority elements in O(N) time and O(1) space.
  - Cyclic Sort places elements in range [1..N] at index (val - 1) to find Missing/Repeating numbers in O(1) space.`,
          codeExample: `// 1. Kadane's Algorithm — Maximum Subarray Sum (O(N) Time, O(1) Space)
function maxSubArraySum(nums) {
  let currSum = nums[0];
  let maxSum = nums[0];
  for (let i = 1; i < nums.length; i++) {
    currSum = Math.max(nums[i], currSum + nums[i]);
    maxSum = Math.max(maxSum, currSum);
  }
  return maxSum;
}

// 2. Boyer-Moore Voting — Majority Element > N/2 (O(N) Time, O(1) Space)
function majorityElement(nums) {
  let candidate = null, count = 0;
  for (const num of nums) {
    if (count === 0) candidate = num;
    count += num === candidate ? 1 : -1;
  }
  return candidate;
}`,
          keyTakeaways: [
            "Contiguous memory gives O(1) random access and superior CPU cache locality over linked lists.",
            "Whenever an array is sorted, immediately think of Binary Search O(log N) or Two Pointers O(N).",
            "For contiguous subarray sum/product problems, use Sliding Window (positive numbers) or Prefix Sum + HashMap (with negatives).",
            "Always verify edge cases: empty array, single element, all negative numbers, and integer overflow.",
          ],
        },
      });

      // (B) Full Lecture Video
      sampleItems.push({
        title: "Arrays Complete Full Lecture — Basics to Hard Interview Problems",
        description:
          "Complete end-to-end lecture covering Array fundamentals, Two Pointers, Sliding Window, Kadane's Algorithm, and FAANG interview problems.",
        type: "long_video",
        subject: arraysTopic.subject,
        topic: arraysTopic._id,
        creator: author._id,
        difficulty: "Medium",
        mediaUrl: "https://www.youtube.com/watch?v=37E9ckMDdTk",
        durationSeconds: 5400,
        approvalStatus: "approved",
        publishedAt: new Date(),
      });

      // (C) All 48 Curated Interview Questions (Easy, Medium, Hard)
      for (const item of arrayInterviewQuestions) {
        sampleItems.push({
          title: item.title,
          description: `${item.difficulty} Array Interview Problem — ${item.title}`,
          type: "interview_question",
          subject: arraysTopic.subject,
          topic: arraysTopic._id,
          creator: author._id,
          difficulty: item.difficulty,
          approvalStatus: "approved",
          publishedAt: new Date(),
          contentData: {
            question: item.question,
            answer: item.answer,
            explanation: item.explanation,
            commonMistakes: item.commonMistakes,
          },
        });
      }
    }

    // --- 2. DBMS -> SQL / Normalization / Joins ---
    const dbmsTopic = findTopic("sql") || findTopic("normal") || findTopic("join") || findTopic("acid");
    if (dbmsTopic) {
      sampleItems.push(
        {
          title: "ACID Properties & SQL Joins Cheat Sheet",
          description: "Core DBMS concepts asked in every technical interview.",
          type: "notes",
          subject: dbmsTopic.subject,
          topic: dbmsTopic._id,
          creator: author._id,
          difficulty: "Easy",
          approvalStatus: "approved",
          contentData: {
            notesBody:
              "ACID Properties ensure reliable database transactions:\n• Atomicity: All operations in a transaction succeed or none do (All-or-Nothing).\n• Consistency: Database moves from one valid state to another preserving constraints.\n• Isolation: Concurrent transactions do not interfere with each other.\n• Durability: Once committed, changes survive system crashes.\n\nSQL Joins Quick Summary:\n• INNER JOIN: Returns only matching rows from both tables.\n• LEFT JOIN: All rows from left table + matching rows from right (NULL if no match).\n• FULL OUTER JOIN: All rows when there is a match in either table.",
            codeExample: `-- Find 2nd Highest Salary in SQL (Classic Interview Query)
SELECT MAX(salary) AS SecondHighestSalary
FROM Employees
WHERE salary < (SELECT MAX(salary) FROM Employees);`,
          },
        },
        {
          title: "DELETE vs TRUNCATE vs DROP in SQL",
          description: "Classic DBMS comparison question.",
          type: "interview_question",
          subject: dbmsTopic.subject,
          topic: dbmsTopic._id,
          creator: author._id,
          difficulty: "Easy",
          approvalStatus: "approved",
          contentData: {
            question: "What is the exact difference between DELETE, TRUNCATE, and DROP?",
            answer:
              "1. DELETE (DML): Removes specific rows using a WHERE clause; logs each row deletion, fires triggers, and can be rolled back.\n2. TRUNCATE (DDL): Removes all rows instantly without logging individual row deletions; resets identity counters and cannot be filtered with WHERE.\n3. DROP (DDL): Deletes the entire table structure, indexes, and data permanently from the database.",
            commonMistakes:
              "Saying TRUNCATE is a DML command — it is actually a DDL command because it deallocates data pages.",
          },
        }
      );
    }

    // --- 3. OOPs -> Pillars / Polymorphism / Inheritance ---
    const oopsTopic = findTopic("oop") || findTopic("polymorphism") || findTopic("encapsulation") || findTopic("class");
    if (oopsTopic) {
      sampleItems.push(
        {
          title: "4 Pillars of Object-Oriented Programming (OOPs)",
          description: "Encapsulation, Abstraction, Inheritance, and Polymorphism explained with real examples.",
          type: "notes",
          subject: oopsTopic.subject,
          topic: oopsTopic._id,
          creator: author._id,
          difficulty: "Easy",
          approvalStatus: "approved",
          contentData: {
            notesBody:
              "1. Encapsulation: Wrapping data (variables) and methods together into a single unit (class) and restricting direct access using private/protected modifiers.\n2. Abstraction: Hiding internal implementation details and showing only essential functionality (via abstract classes & interfaces).\n3. Inheritance: Reusing properties and behaviors of a parent class in a child class (IS-A relationship).\n4. Polymorphism: One interface, multiple forms — Compile-time (Method Overloading) and Runtime (Method Overriding).",
            codeExample: `// Runtime Polymorphism Example (Java)
class Payment {
  void pay() { System.out.println("Processing generic payment"); }
}
class UPIPayment extends Payment {
  @Override
  void pay() { System.out.println("Processing instant UPI payment"); }
}`,
          },
        },
        {
          title: "Method Overloading vs Method Overriding",
          description: "Must-know OOPs interview question.",
          type: "interview_question",
          subject: oopsTopic.subject,
          topic: oopsTopic._id,
          creator: author._id,
          difficulty: "Easy",
          approvalStatus: "approved",
          contentData: {
            question: "Differentiate between Method Overloading and Method Overriding.",
            answer:
              "• Method Overloading (Compile-Time Polymorphism): Same method name within the SAME class with different parameter lists (type, number, or order). Return type alone cannot overload a method.\n• Method Overriding (Runtime Polymorphism): Subclass provides a specific implementation of a method already defined in its parent class with the exact same signature.",
            commonMistakes:
              "Claiming static or private methods can be overridden — static methods are hidden (method hiding), not overridden.",
          },
        }
      );
    }

    // --- 4. Operating Systems -> Process / Deadlock / Scheduling ---
    const osTopic = findTopic("process") || findTopic("deadlock") || findTopic("thread") || findTopic("memory");
    if (osTopic) {
      sampleItems.push({
        title: "Process vs Thread & Deadlock Conditions",
        description: "High-frequency OS interview concepts.",
        type: "interview_question",
        subject: osTopic.subject,
        topic: osTopic._id,
        creator: author._id,
        difficulty: "Medium",
        approvalStatus: "approved",
        contentData: {
          question: "What is the difference between a Process and a Thread, and what are the 4 Coffman conditions for Deadlock?",
          answer:
            "• Process vs Thread: A process is an independent program in execution with its own isolated memory space (heavyweight). A thread is the smallest unit of CPU execution inside a process that shares code, data, and heap memory with peer threads (lightweight).\n• 4 Necessary Conditions for Deadlock: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, and (4) Circular Wait.",
          commonMistakes:
            "Forgetting that threads have their own separate Stack and Program Counter even though they share the Heap.",
        },
      });
    }

    let insertedCount = 0;
    for (const item of sampleItems) {
      const exists = await Content.findOne({ title: item.title, topic: item.topic });
      if (!exists) {
        await Content.create(item);
        insertedCount++;
      }
    }

    console.log(`🎉 Successfully seeded ${insertedCount} approved study materials (including full Arrays showcase)!`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding content:", error);
    process.exit(1);
  }
};

seedSampleContent();
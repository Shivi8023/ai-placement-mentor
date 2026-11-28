import dotenv from "dotenv";
import mongoose from "mongoose";
import Subject from "../models/Subject.model.js";
import Topic from "../models/Topic.model.js";

dotenv.config();

const seedData = [
  {
    name: "DSA (Data Structures and Algorithms)",
    description: "Master core data structures, algorithmic paradigms, and problem-solving patterns for coding interviews.",
    icon: "Code2",
    order: 1,
    topics: [
      "Arrays", "Strings", "Linked Lists", "Stack", "Queue",
      "Searching", "Sorting", "Recursion", "Backtracking", "Trees",
      "Binary Search Trees", "Graphs", "Dynamic Programming", "Greedy Algorithms", "Hashing"
    ],
  },
  {
    name: "Aptitude and Logical Reasoning",
    description: "Sharpen quantitative aptitude, logical puzzles, and verbal skills for placement screening rounds.",
    icon: "BrainCircuit",
    order: 2,
    topics: [
      "Percentages", "Profit and Loss", "Time and Work", "Time, Speed and Distance",
      "Probability", "Permutation and Combination", "Number System", "Logical Reasoning",
      "Puzzles", "Verbal Ability"
    ],
  },
  {
    name: "DBMS and SQL",
    description: "Understand relational databases, normalization, ACID transactions, indexing, and complex SQL queries.",
    icon: "Database",
    order: 3,
    topics: [
      "Introduction to DBMS", "Keys", "Normalization", "ER Model", "SQL Basics",
      "Joins", "Subqueries", "Aggregate Functions", "Transactions", "Indexing"
    ],
  },
  {
    name: "Operating Systems",
    description: "Learn processes, threads, CPU scheduling, deadlocks, memory management, and synchronization.",
    icon: "Cpu",
    order: 4,
    topics: [
      "Process Management", "Threads", "CPU Scheduling", "Deadlocks",
      "Memory Management", "Paging", "Segmentation", "Synchronization"
    ],
  },
  {
    name: "Computer Networks",
    description: "Explore OSI & TCP/IP layers, HTTP/HTTPS, DNS, routing protocols, and network security basics.",
    icon: "Network",
    order: 5,
    topics: [
      "OSI Model", "TCP/IP Model", "HTTP and HTTPS", "DNS",
      "TCP vs UDP", "IP Addressing", "Routing", "Network Security Basics"
    ],
  },
  {
    name: "OOPs and Programming",
    description: "Build strong object-oriented design foundations with classes, polymorphism, inheritance, and memory concepts.",
    icon: "Layers",
    order: 6,
    topics: [
      "Classes and Objects", "Encapsulation", "Abstraction", "Inheritance",
      "Polymorphism", "Constructors", "Destructors", "Function Overloading",
      "Function Overriding", "Pointers and References"
    ],
  },
];

const seedSubjectsAndTopics = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding subjects & topics...");

    for (const item of seedData) {
      let subject = await Subject.findOne({ name: item.name });

      if (!subject) {
        subject = await Subject.create({
          name: item.name,
          description: item.description,
          icon: item.icon,
          order: item.order,
        });
        console.log(`✅ Created Subject: ${subject.name}`);
      } else {
        console.log(`ℹ️ Subject already exists: ${subject.name}`);
      }

      for (let i = 0; i < item.topics.length; i++) {
        const topicTitle = item.topics[i];
        const exists = await Topic.findOne({ subject: subject._id, title: topicTitle });

        if (!exists) {
          await Topic.create({
            title: topicTitle,
            description: `Comprehensive placement guide, notes, videos, and quiz on ${topicTitle}.`,
            subject: subject._id,
            order: i + 1,
          });
        }
      }
      console.log(`   ↳ Synced ${item.topics.length} topics for ${subject.name}`);
    }

    console.log("🎉 All 6 Subjects and Topics seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding error:", error.message);
    process.exit(1);
  }
};

seedSubjectsAndTopics();
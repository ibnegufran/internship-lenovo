// Quick practice examples from Masterclass 2: Modern JavaScript (ES6+)

const modules = [
  { name: "HTML & CSS", hours: 6, completed: true },
  { name: "JavaScript", hours: 8, completed: true },
  { name: "Node & MongoDB", hours: 7, completed: false },
];

// 1. Destructuring + default parameters
const formatModule = ({ name, hours, completed = false }) =>
  `${name} (${hours} hrs) - ${completed ? "Done" : "In Progress"}`;

// 2. filter, map, reduce
const completedNames = modules.filter((m) => m.completed).map((m) => m.name);
const totalHours = modules.reduce((sum, m) => sum + m.hours, 0);

// 3. Spread operator to add an item without mutating the original array
const updatedModules = [...modules, { name: "React", hours: 6, completed: false }];

// 4. Async/await pattern with try/catch
async function simulateFetchProgress() {
  try {
    const data = await Promise.resolve({
      completedNames,
      totalHours,
      count: updatedModules.length,
    });
    console.log("Summary:", data);
    console.log("Formatted:", updatedModules.map(formatModule));
  } catch (err) {
    console.error("Failed to load summary:", err.message);
  }
}

simulateFetchProgress();

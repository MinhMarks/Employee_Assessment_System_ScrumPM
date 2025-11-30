// Script để test backend API
const BACKEND_URL = process.argv[2] || "http://localhost:4000";

console.log(`\n🔍 Testing backend at: ${BACKEND_URL}\n`);

// Test 1: Health check
fetch(`${BACKEND_URL}/`)
  .then(res => res.text())
  .then(data => {
    console.log("✅ Health check:", data);
    return testLogin();
  })
  .catch(err => {
    console.error("❌ Health check failed:", err.message);
  });

// Test 2: Login
async function testLogin() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "manager",
        password: "123456"
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    
    if (data.token) {
      console.log("✅ Login successful");
      console.log("   User:", data.user.fullName);
      console.log("   Role:", data.user.role);
      return testEmployees(data.token);
    } else {
      console.log("❌ Login failed: No token received");
    }
  } catch (err) {
    console.error("❌ Login failed:", err.message);
  }
}

// Test 3: Get employees
async function testEmployees(token) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/employees`, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const employees = await response.json();
    console.log("✅ Get employees successful");
    console.log(`   Found ${employees.length} employees`);
    console.log("\n🎉 All tests passed!\n");
  } catch (err) {
    console.error("❌ Get employees failed:", err.message);
  }
}

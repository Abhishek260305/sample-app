const fs = require('fs');
const path = require('path');

// Function to view IP logs
function viewLogs() {
  const jsonFilePath = path.join(__dirname, 'tracked_ips.json');
  const textFilePath = path.join(__dirname, 'tracked_ips.txt');

  console.log('🔍 IP Tracking Logs Viewer\n');
  console.log('=' .repeat(50));

  // Check if files exist
  if (!fs.existsSync(jsonFilePath) && !fs.existsSync(textFilePath)) {
    console.log('❌ No log files found yet.');
    console.log('💡 Visit your website to start tracking IPs!');
    return;
  }

  // Read and display JSON data
  if (fs.existsSync(jsonFilePath)) {
    try {
      const jsonData = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8'));
      
      console.log('\n📊 JSON Log Data:');
      console.log('-'.repeat(30));
      console.log(`Total Visits: ${jsonData.length}`);
      
      // Get unique IPs
      const uniqueIPs = new Set(jsonData.map(entry => entry.ip));
      console.log(`Unique IPs: ${uniqueIPs.size}`);
      
      // Display unique IPs
      console.log('\n🌐 Unique IP Addresses:');
      uniqueIPs.forEach(ip => console.log(`  • ${ip}`));
      
      // Page statistics
      const pageStats = jsonData.reduce((acc, entry) => {
        acc[entry.page] = (acc[entry.page] || 0) + 1;
        return acc;
      }, {});
      
      console.log('\n📄 Page Visit Statistics:');
      Object.entries(pageStats)
        .sort(([,a], [,b]) => b - a)
        .forEach(([page, count]) => {
          console.log(`  • ${page}: ${count} visits`);
        });
      
      // Recent visits
      console.log('\n⏰ Recent Visits (Last 5):');
      jsonData.slice(-5).reverse().forEach(visit => {
        const date = new Date(visit.timestamp).toLocaleString();
        console.log(`  • ${visit.ip} | ${visit.page} | ${date}`);
      });
      
    } catch (error) {
      console.error('❌ Error reading JSON file:', error.message);
    }
  }

  // Read and display text data
  if (fs.existsSync(textFilePath)) {
    try {
      const textData = fs.readFileSync(textFilePath, 'utf8');
      const lines = textData.trim().split('\n');
      
      console.log('\n📝 Text Log Data:');
      console.log('-'.repeat(30));
      console.log(`Total Log Entries: ${lines.length}`);
      
      if (lines.length > 0) {
        console.log('\n📋 Recent Entries:');
        lines.slice(-10).forEach((line, index) => {
          console.log(`  ${lines.length - 10 + index + 1}. ${line}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Error reading text file:', error.message);
    }
  }

  console.log('\n' + '=' .repeat(50));
  console.log('💡 Tip: Run this script after visiting your website to see new data!');
}

// Run the viewer
viewLogs();

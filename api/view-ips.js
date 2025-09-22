
const fs = require('fs');
const path = require('path');

export default async function handler(req, res) {
  // Enable CORS for all origins
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const tmpLogFilePath = path.join('/tmp', 'user_ips.json');
    const localLogFilePath = path.join(process.cwd(), 'tracked_ips.json');
    const tmpTextLogPath = path.join('/tmp', 'user_ips.txt');
    const localTextLogPath = path.join(process.cwd(), 'tracked_ips.txt');

    let jsonData = [];
    let textData = '';

    // Read JSON log file (try local first, then tmp)
    try {
      if (fs.existsSync(localLogFilePath)) {
        const fileContent = fs.readFileSync(localLogFilePath, 'utf8');
        jsonData = JSON.parse(fileContent);
      } else if (fs.existsSync(tmpLogFilePath)) {
        const fileContent = fs.readFileSync(tmpLogFilePath, 'utf8');
        jsonData = JSON.parse(fileContent);
      }
    } catch (error) {
      console.error('Error reading JSON log file:', error);
    }

    // Read text log file (try local first, then tmp)
    try {
      if (fs.existsSync(localTextLogPath)) {
        textData = fs.readFileSync(localTextLogPath, 'utf8');
      } else if (fs.existsSync(tmpTextLogPath)) {
        textData = fs.readFileSync(tmpTextLogPath, 'utf8');
      }
    } catch (error) {
      console.error('Error reading text log file:', error);
    }

    // Get unique IPs count
    const uniqueIPs = new Set(jsonData.map(entry => entry.ip));
    const totalVisits = jsonData.length;

    // Get page visit statistics
    const pageStats = jsonData.reduce((acc, entry) => {
      acc[entry.page] = (acc[entry.page] || 0) + 1;
      return acc;
    }, {});

    // Get recent visits (last 10)
    const recentVisits = jsonData.slice(-10).reverse();

    res.status(200).json({
      success: true,
      stats: {
        totalVisits,
        uniqueIPs: uniqueIPs.size,
        uniqueIPList: Array.from(uniqueIPs),
        pageStats
      },
      recentVisits,
      allData: jsonData,
      textLog: textData
    });

  } catch (error) {
    console.error('Error reading IP logs:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

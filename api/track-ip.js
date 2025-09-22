const fs = require('fs');
const path = require('path');

export default async function handler(req, res) {
  // Enable CORS for all origins
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // COMMENTED OUT: IP tracking disabled
  /*
  try {
    // Get IP address from various headers with better detection
    let ip = 'unknown';
    let ipSource = 'none';
    
    // Debug: Log all available headers for IP detection
    console.log('🔍 IP Detection Debug:');
    console.log('Available headers:', {
      'cf-connecting-ip': req.headers['cf-connecting-ip'],
      'true-client-ip': req.headers['true-client-ip'],
      'x-forwarded-for': req.headers['x-forwarded-for'],
      'x-real-ip': req.headers['x-real-ip'],
      'x-client-ip': req.headers['x-client-ip'],
      'connection.remoteAddress': req.connection?.remoteAddress,
      'socket.remoteAddress': req.socket?.remoteAddress
    });
    
    // Try different IP sources in order of reliability
    if (req.headers['cf-connecting-ip']) {
      // Cloudflare - most reliable for real IP
      ip = req.headers['cf-connecting-ip'];
      ipSource = 'cf-connecting-ip';
      console.log('✅ Using Cloudflare IP:', ip);
    } else if (req.headers['true-client-ip']) {
      // Cloudflare alternative
      ip = req.headers['true-client-ip'];
      ipSource = 'true-client-ip';
      console.log('✅ Using Cloudflare alternative IP:', ip);
    } else if (req.headers['x-forwarded-for']) {
      // Standard proxy header
      ip = req.headers['x-forwarded-for'];
      ipSource = 'x-forwarded-for';
      console.log('✅ Using x-forwarded-for IP:', ip);
    } else if (req.headers['x-real-ip']) {
      // Nginx proxy
      ip = req.headers['x-real-ip'];
      ipSource = 'x-real-ip';
      console.log('✅ Using x-real-ip IP:', ip);
    } else if (req.headers['x-client-ip']) {
      // Alternative header
      ip = req.headers['x-client-ip'];
      ipSource = 'x-client-ip';
      console.log('✅ Using x-client-ip IP:', ip);
    } else if (req.connection?.remoteAddress) {
      // Direct connection
      ip = req.connection.remoteAddress;
      ipSource = 'connection.remoteAddress';
      console.log('✅ Using connection.remoteAddress IP:', ip);
    } else if (req.socket?.remoteAddress) {
      // Socket connection
      ip = req.socket.remoteAddress;
      ipSource = 'socket.remoteAddress';
      console.log('✅ Using socket.remoteAddress IP:', ip);
    } else {
      console.log('❌ No IP found in any header');
    }

    // Extract the first IP if it's a comma-separated list (common with proxies)
    const clientIP = ip.split(',')[0].trim();
    
    console.log(`🎯 Final IP: ${clientIP} (source: ${ipSource})`);

    // Get additional request information
    const userAgent = req.headers['user-agent'] || 'unknown';
    const referer = req.headers['referer'] || 'direct';
    const timestamp = new Date().toISOString();
    const page = req.query.page || 'unknown';

    // Create log entry
    const logEntry = {
      ip: clientIP,
      userAgent,
      referer,
      timestamp,
      page,
      url: req.query.url || 'unknown'
    };

    // File paths for storing IPs (both in Vercel's /tmp and local project directory)
    const tmpLogFilePath = path.join('/tmp', 'user_ips.json');
    const localLogFilePath = path.join(process.cwd(), 'tracked_ips.json');
    const tmpTextLogPath = path.join('/tmp', 'user_ips.txt');
    const localTextLogPath = path.join(process.cwd(), 'tracked_ips.txt');

    // Read existing logs or create empty array
    let existingLogs = [];
    try {
      // Try to read from local file first, then tmp
      if (fs.existsSync(localLogFilePath)) {
        const fileContent = fs.readFileSync(localLogFilePath, 'utf8');
        existingLogs = JSON.parse(fileContent);
      } else if (fs.existsSync(tmpLogFilePath)) {
        const fileContent = fs.readFileSync(tmpLogFilePath, 'utf8');
        existingLogs = JSON.parse(fileContent);
      }
    } catch (error) {
      console.error('Error reading existing logs:', error);
      existingLogs = [];
    }

    // Add new log entry
    existingLogs.push(logEntry);

    // Keep only last 1000 entries to prevent file from growing too large
    if (existingLogs.length > 1000) {
      existingLogs = existingLogs.slice(-1000);
    }

    // Write to both tmp and local files
    try {
      // Write to Vercel tmp directory (for serverless functions)
      fs.writeFileSync(tmpLogFilePath, JSON.stringify(existingLogs, null, 2));
      
      // Write to local project directory (for easy access)
      fs.writeFileSync(localLogFilePath, JSON.stringify(existingLogs, null, 2));
    } catch (error) {
      console.error('Error writing to log files:', error);
    }

    // Also create simple text logs for easy reading
    const textEntry = `${timestamp} | ${clientIP} | ${page} | ${userAgent.substring(0, 100)}\n`;
    
    try {
      // Write to both tmp and local text files
      fs.appendFileSync(tmpTextLogPath, textEntry);
      fs.appendFileSync(localTextLogPath, textEntry);
    } catch (error) {
      console.error('Error writing to text log files:', error);
    }

    // Return success response with debug info
    res.status(200).json({
      success: true,
      message: 'IP tracked successfully',
      ip: clientIP,
      ipSource: ipSource,
      timestamp,
      debug: {
        allHeaders: {
          'cf-connecting-ip': req.headers['cf-connecting-ip'],
          'true-client-ip': req.headers['true-client-ip'],
          'x-forwarded-for': req.headers['x-forwarded-for'],
          'x-real-ip': req.headers['x-real-ip'],
          'x-client-ip': req.headers['x-client-ip'],
          'connection.remoteAddress': req.connection?.remoteAddress,
          'socket.remoteAddress': req.socket?.remoteAddress
        },
        selectedSource: ipSource,
        rawIP: ip
      }
    });

  } catch (error) {
    console.error('Error in IP tracking:', error);
    res.status(500).json({
      success: false,
      message: 'Error tracking IP',
      error: error.message
    });
  }
  */
  
  // COMMENTED OUT: Return disabled response
  res.status(200).json({
    success: false,
    message: 'IP tracking is currently disabled',
    trackingDisabled: true
  });
}

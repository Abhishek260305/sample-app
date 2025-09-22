export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Collect all possible IP sources
  const ipData = {
    // Our current method
    currentIP: req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 
               req.headers['x-real-ip'] || 
               req.connection?.remoteAddress || 
               req.socket?.remoteAddress ||
               'unknown',
    
    // All headers that might contain IP info
    headers: {
      'x-forwarded-for': req.headers['x-forwarded-for'],
      'x-real-ip': req.headers['x-real-ip'],
      'x-client-ip': req.headers['x-client-ip'],
      'x-forwarded': req.headers['x-forwarded'],
      'x-cluster-client-ip': req.headers['x-cluster-client-ip'],
      'forwarded-for': req.headers['forwarded-for'],
      'forwarded': req.headers['forwarded'],
      'cf-connecting-ip': req.headers['cf-connecting-ip'], // Cloudflare
      'true-client-ip': req.headers['true-client-ip'],     // Cloudflare
      'x-azure-clientip': req.headers['x-azure-clientip'], // Azure
      'x-aws-via': req.headers['x-aws-via'],               // AWS
    },
    
    // Connection info
    connection: {
      remoteAddress: req.connection?.remoteAddress,
      remotePort: req.connection?.remotePort,
      localAddress: req.connection?.localAddress,
      localPort: req.connection?.localPort,
    },
    
    // Socket info
    socket: {
      remoteAddress: req.socket?.remoteAddress,
      remotePort: req.socket?.remotePort,
    },
    
    // Vercel specific
    vercel: {
      region: req.headers['x-vercel-id'],
      country: req.headers['x-vercel-ip-country'],
      city: req.headers['x-vercel-ip-city'],
      timezone: req.headers['x-vercel-ip-timezone'],
    },
    
    // User agent and other info
    userAgent: req.headers['user-agent'],
    referer: req.headers['referer'],
    timestamp: new Date().toISOString(),
  };

  res.status(200).json({
    success: true,
    message: 'IP Debug Information',
    data: ipData
  });
}

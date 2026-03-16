const fs = require('fs');
const os = require('os');
const path = require('path');

function getLocalIp() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal (i.e. 127.0.0.1) and non-ipv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

const ip = getLocalIp();
const envPath = path.resolve(__dirname, '../.env');

// Configuration for variables to update
const updates = [
    {
        key: 'EXPO_PUBLIC_SUPABASE_URL',
        port: '54321' // Default Supabase local port
    },
    {
        key: 'EXPO_PUBLIC_API_URL',
        port: '4000' // Default API port
    }
];

console.log(`📡 Detected local IP: ${ip}`);

let envContent = '';
if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
} else {
    console.log('⚠️ No .env file found. Please ensure you have one with your API keys.');
}

let updated = false;

updates.forEach(({ key, port }) => {
    const newUrl = `http://${ip}:${port}`;
    const pattern = new RegExp(`^${key}=.*$`, 'm');

    if (pattern.test(envContent)) {
        // Only update if changed
        const currentMatch = envContent.match(pattern)[0];
        if (currentMatch !== `${key}=${newUrl}`) {
            envContent = envContent.replace(pattern, `${key}=${newUrl}`);
            console.log(`✅ Updated ${key} to ${newUrl}`);
            updated = true;
        } else {
            console.log(`ℹ️  ${key} is already set to ${newUrl}`);
        }
    } else {
        envContent += `\n${key}=${newUrl}`;
        console.log(`✅ Added ${key}=${newUrl}`);
        updated = true;
    }
});

if (updated) {
    fs.writeFileSync(envPath, envContent.trim() + '\n');
    console.log(`✨ Successfully updated apps/mobile/.env`);
} else {
    console.log(`✨ apps/mobile/.env is already up to date`);
}

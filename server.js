console.log('Current directory:', __dirname);
console.log('Files in directory:');
const fs = require('fs');
fs.readdirSync(__dirname).forEach(file => {
  console.log(' - ', file);
});


const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

// Serve static files from the current directory
app.use(express.static(path.join(__dirname)));

// Handle all routes by serving index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`Pawfect Breeds app running on port ${port}`);
});
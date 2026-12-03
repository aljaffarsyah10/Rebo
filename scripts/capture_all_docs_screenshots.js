const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const isInteractive = process.argv.includes('--interactive');

const targets = [
  {
    url: 'http://localhost:3000/rebo/overview',
    name: '01_overview_dashboard.png',
    auth: true,
    wait: 4000
  },
  {
    url: 'http://localhost:3000/rebo/formRB/pemenuhan',
    name: '02_pilar_pemenuhan.png',
    auth: true,
    wait: 4000
  },
  {
    url: 'http://localhost:3000/rebo/monitoring',
    name: '03_monitoring_capaian.png',
    auth: true,
    wait: 4500
  },
  {
    url: 'http://localhost:3000/auth/sign-in',
    name: '04_login_page.png',
    auth: false,
    wait: 3000
  }
];

function waitForEnter(promptText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    rl.question(promptText, () => {
      rl.close();
      resolve();
    });
  });
}

(async () => {
  const outputDir = path.resolve(__dirname, '../public/docs');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(
    `Launching browser (${isInteractive ? 'interactive' : 'headless'})...`
  );
  const browser = await puppeteer.launch({
    executablePath:
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: !isInteractive,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,920']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 920, deviceScaleFactor: 1.5 });

  if (isInteractive) {
    await page.goto('http://localhost:3000/auth/sign-in', {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await waitForEnter(
      'Silakan login di jendela Chrome yang terbuka, lalu tekan ENTER di terminal untuk mulai mengambil screenshot...'
    );
  }

  for (const item of targets) {
    const outPath = path.join(outputDir, item.name);
    console.log(`Capturing ${item.name} from ${item.url}...`);
    try {
      await page.goto(item.url, {
        waitUntil: 'domcontentloaded',
        timeout: 60000
      });
      await new Promise((r) => setTimeout(r, item.wait));

      if (item.auth && page.url().includes('/auth/sign-in')) {
        console.warn(
          `Skipped ${item.name}: redirected to sign-in. Jalankan ulang dengan flag --interactive untuk login terlebih dahulu.`
        );
        continue;
      }

      await page.screenshot({ path: outPath, fullPage: false });
      console.log(`Saved: ${item.name} (URL: ${page.url()})`);

      if (item.name === '01_overview_dashboard.png') {
        const homePath = path.resolve(__dirname, '../public/Homepage_rebo.png');
        fs.copyFileSync(outPath, homePath);
        console.log(
          'Updated public/Homepage_rebo.png with real dashboard screenshot'
        );
      }
    } catch (err) {
      console.error(`Failed ${item.name}: ${err.message}`);
    }
  }

  await browser.close();
  console.log('Screenshot workflow finished.');
})();

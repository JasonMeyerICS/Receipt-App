# Setting up automatic sending

Auto-send emails last week's receipts PDF to your manager from your own Gmail, with the PDF attached and you CC'd if you choose. It uses a small script in your Google account. A web page can't send email by itself, so the script does the sending.

**When it sends:** the first time you open the app each week, on Monday or later, it emails *last* week's report, once. Your receipts are kept on your phone, so the app needs to be opened for this to happen. If you're offline, it sends the next time you open the app with a connection.

Setup takes about 10 minutes, once. It's easiest on a computer, but a phone works too.

## 1. Create the script

1. Go to **https://script.google.com** and sign in with the Google account you want the emails to come from.
2. Click **New project**. Name it **Work Receipts** by clicking "Untitled project" at the top.
3. Delete everything in the editor and paste in the whole of [`apps-script/Code.gs`](apps-script/Code.gs) from this repository.

## 2. Add your secret key

1. In the app, open **Report settings → Automatic sending** and tap **Copy** next to **Secret key**.
2. In the script, replace `PASTE-THE-KEY-FROM-THE-APP-HERE` with that key, keeping the quote marks:
   ```js
   const SECRET_KEY = 'abc123-def456-ghi789';
   ```
3. Click **Save** (the disk icon).

The key stops anyone else from sending email through your script. Don't share it.

## 3. Give the script permission to send email

1. In the toolbar, choose the function **authorize** from the dropdown, then click **Run**.
2. Google asks for permission. Pick your account.
3. You'll see **"Google hasn't verified this app"**. That's normal for a script you wrote yourself. Click **Advanced → Go to Work Receipts (unsafe)**, then **Allow**. The only permission it asks for is to send email as you.

## 4. Publish it as a web app

1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**. "Anyone" lets your phone reach it; the secret key keeps it private.
4. Click **Deploy**, then copy the **Web app URL**. It ends in `/exec`.

## 5. Connect the app

1. In the app's **Report settings**, fill in **Manager's email**, and **Your email** if you want to be CC'd.
2. Under **Automatic sending**, paste the Web app URL into **Google script address**.
3. Tap **Send test email to me** and check your inbox.
4. Tick **Auto-send last week's report**, then tap **Save settings**.

A **Send to manager** button also appears next to the week's report, so you can email any week right away.

## Troubleshooting

- **"Wrong secret key"**: the key in the app and in the script don't match. Copy it again, paste it into the script, save, and redeploy (step 6 below).
- **"Couldn't reach your Google script"**: check the address ends in `/exec`, and that **Who has access** is **Anyone**.
- **No email arrives**: check your Spam folder and Gmail's **Sent** folder. Personal Google accounts can send about 100 emails a day through scripts.
- **The email comes from your Gmail, not your work email**: the script can only send from the Google account it lives in. If your work email is a Google Workspace account, create the script while signed in to that account.

## 6. If you change the script later

Click **Deploy → Manage deployments**, then the pencil icon. Set **Version** to **New version** and click **Deploy**. The address stays the same.

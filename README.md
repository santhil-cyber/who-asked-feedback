# Who Asked feedback

The page Chrome opens when someone removes the Who Asked extension. It is static and hosted on GitHub Pages. Answers go to a private Google Sheet.

## Connect it to a sheet

1. Create a sheet at https://sheets.new.
2. Choose **Extensions > Apps Script**, replace the sample code with [collector.gs](collector.gs) and save.
3. Pick `test` in the toolbar and press **Run**. Allow access when Google asks. A test row appears in the sheet's **Responses** tab, and a copy is emailed to you. The log shows the sheet's address.
4. Choose **Deploy > New deployment > Web app**. Set **Execute as** to *Me* and **Who has access** to *Anyone*, then deploy.
5. Copy the web app URL, which ends in `/exec`, into `feedback-endpoint` near the top of `index.html`, and push.

The sheet stays private. The URL can only add rows. To stop the emails, set `EMAIL_ME` to `false` and deploy a new version.

## What is saved

The reason, the optional details, whether they would install it again, an optional email address, the extension version and a random ID for that answer.

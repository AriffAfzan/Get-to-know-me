# Let's Get to Know Me

A simple personal website for the 60-minute web deployment challenge.

## Easiest way to open the website on your laptop

1. Open this project folder.
2. Find the file named `index.html`.
3. Double-click `index.html`.
4. Your browser should open the website.

## Better way to preview the website with a local server

If you can use Terminal or Command Prompt:

```bash
cd /workspace/Get-to-know-me
python3 -m http.server 4173
```

Then open this link in your browser:

```text
http://127.0.0.1:4173
```

To stop the server, press `Ctrl + C` in the terminal.

## How to upload for the competition

Upload these files into your hosting `public_html` folder:

```text
index.html
styles.css
script.js
```

Your hosting folder should look like this:

```text
public_html/
├── index.html
├── styles.css
└── script.js
```

After uploading, open your subdomain in the browser. Example:

```text
https://ariff.kvkslaunchpad.com
```

If your subdomain is different, replace `ariff` with your own subdomain name.

## Important competition reminder

Make sure `index.html` is directly inside `public_html`, not inside another folder. If it is inside another folder, the website might not appear when the judges open your subdomain.

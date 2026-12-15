# UTM Smart Library — Smart Book Finder Prototype

A responsive static website prototype for searching a sample library catalogue, scanning a book barcode with a camera or uploaded image, viewing book details and shelf location, and managing sample records.

## Run locally

1. Open this folder in Visual Studio Code.
2. Install/enable the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Allow camera permission when prompted. Camera scanning requires `https://` or `http://localhost`; it normally will not work when opening the file directly with `file://`.

The scanner uses the `html5-qrcode` library from a CDN, so an internet connection is required for barcode scanning.

## Publish on GitHub Pages

1. Upload the complete folder contents to your GitHub repository (keep `index.html` at the repository root).
2. In GitHub, open **Settings → Pages**.
3. Under Build and deployment, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
4. Open the published HTTPS URL. Camera access can work on the HTTPS GitHub Pages site after permission is granted.

## Prototype features

- Search by title, author, ISBN, category or publisher.
- Filter by availability.
- Barcode scan with device camera (EAN-13, EAN-8, UPC, Code 128 and QR formats supported by the library).
- Upload an image containing a barcode and decode it.
- View sample bibliographic information, availability and floor/section/shelf.
- Demo librarian tools to add, edit and delete book records.
- Custom librarian changes are saved in the current browser's `localStorage` only.

## Important limitations

- All included book records and shelf locations are **illustrative sample data**, not verified UTM library catalogue records. Do not use them to navigate to real shelves.
- ISBN barcodes identify an edition/title, not an individual physical copy or its live location. A real deployment needs UTM's approved catalogue/inventory integration and a copy-level barcode/RFID identifier where applicable.
- This is a front-end prototype. It has no user accounts, server database, staff authentication, synchronisation between devices, live borrowing status or connection to UTM systems.
- The Librarian section is a demonstration only and is not secured. Do not enter private or official library data.

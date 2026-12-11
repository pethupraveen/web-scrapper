import pandas as pd
import requests
from bs4 import BeautifulSoup
import time
import math
from tqdm import tqdm
from tkinter import messagebox, Tk

# -------------------------------
# FILE PATHS
# -------------------------------
INPUT_FILE = "pids.xlsx"
BATCH_SIZE = 500

# -------------------------------
# HEADERS
# -------------------------------
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
}

# -------------------------------
# SCRAPE FUNCTION
# -------------------------------
def get_product_details(pid):
    # Fixed URL: /itm -> /itme (the correct Flipkart product endpoint)
    url = f"https://www.flipkart.com/product/p/itme?pid={pid}"

    try:
        response = requests.get(url, headers=HEADERS, timeout=10)

        if response.status_code != 200:
            return "Not Found", "N/A", "N/A"

        soup = BeautifulSoup(response.text, "html.parser")

        # Try multiple selectors for product name (Flipkart changes class hashes frequently)
        name_tag = soup.find("span", {"class": "v1zwn21k v1zwn26 _1psv1zeb9 _1psv1ze0"}) or \
                   soup.find("h1") or \
                   soup.find("div", string=lambda s: s and "Price" in s)
        product_name = name_tag.text.strip() if name_tag else "Not Found"

        # Rating and reviews use different selectors - rating is typically in a div with rating class,
        # reviews count in a separate element. Using text-pattern fallback since class names rotate.
        rating = "N/A"
        reviews = "N/A"

        # Try to find rating - look for elements containing rating patterns
        rating_candidates = soup.find_all(["div", "span"], string=lambda s: s and ("★" in s or "rating" in s.lower() or "rating" in s))
        if rating_candidates:
            # Take the first rating-related element found
            rating = rating_candidates[0].text.strip()

        # Try to find review count - look for elements with review count patterns
        review_candidates = soup.find_all(["div", "span"], string=lambda s: s and (s.replace(",", "").isdigit() and int(s.replace(",", "")) > 0))
        if review_candidates:
            # Take the first review count element found
            reviews = review_candidates[0].text.strip()

        return product_name, rating, reviews

    except Exception:
        return "Error", "Error", "Error"

# -------------------------------
# READ INPUT
# -------------------------------
def main():
    try:
        df = pd.read_excel(INPUT_FILE)
    except FileNotFoundError:
        print(f"Error: Input file '{INPUT_FILE}' not found")
        return

    if "FSN_ID" not in df.columns:
        print("Error: FSN_ID column missing from input file")
        return

    df["FSN_ID"] = df["FSN_ID"].astype(str)

    # -------------------------------
    # BATCH PROCESSING
    # -------------------------------
    total_rows = len(df)
    num_batches = math.ceil(total_rows / BATCH_SIZE)

    print(f"Total rows: {total_rows}")
    print(f"Processing in {num_batches} batches...\n")

    for batch_num in range(num_batches):

        start = batch_num * BATCH_SIZE
        end = start + BATCH_SIZE

        batch_df = df.iloc[start:end].copy()

        print(f"\nProcessing Batch {batch_num + 1} (Rows {start} to {end})")

        product_names = []
        ratings = []
        reviews_list = []

        for pid in tqdm(batch_df["FSN_ID"], desc=f"Batch {batch_num + 1}", unit="product"):
            # Skip empty/NaN PID values
            if not pid or pid.strip() == "":
                product_names.append("Skipped")
                ratings.append("N/A")
                reviews_list.append("N/A")
                time.sleep(1)
                continue

            print(f"Fetching: {pid}")

            name, rating, reviews = get_product_details(pid)

            product_names.append(name)
            ratings.append(rating)
            reviews_list.append(reviews)

            # Rate limiting with jitter (1.5-2.5 seconds to avoid detection)
            import random
            time.sleep(2 + random.random() * 1)

        batch_df["Product_Name"] = product_names
        batch_df["Rating"] = ratings
        batch_df["Reviews"] = reviews_list

        output_file = f"output_batch_{batch_num + 1}.xlsx"
        try:
            batch_df.to_excel(output_file, index=False)
            print(f"✅ Saved: {output_file}")
        except Exception as e:
            print(f"❌ Error saving {output_file}: {e}")

    print("\n🎉 All batches completed!")

    # Show GUI completion message only if running with display support
    try:
        from tkinter import messagebox, Tk
        root = Tk()
        root.withdraw()
        messagebox.showinfo("Finished", "All batches completed successfully!")
        root.destroy()
    except Exception:
        # GUI not available, just print
        print("All batches completed!")

if __name__ == "__main__":
    main()
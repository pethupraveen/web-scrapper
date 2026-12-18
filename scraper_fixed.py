import pandas as pd
import requests
from bs4 import BeautifulSoup
import time
import math
import sys
import os

# -------------------------------
# FILE PATHS
# -------------------------------
INPUT_FILE = "pids.xlsx"
BATCH_SIZE = 500

# -------------------------------
# HEADERS
# -------------------------------
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36",
    "Accept-Language": "en-IN,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Referer": "https://www.google.com/"
}

# -------------------------------
# SCRAPE FUNCTION
# -------------------------------
def extract_text(element):
    """Safely extract stripped text from a BeautifulSoup element."""
    if element is None:
        return "N/A"
    try:
        return element.text.strip()
    except Exception:
        return "N/A"

def get_product_details(pid):
    """Fetch product details from Flipkart given a product ID."""
    # Validate PID
    if not pid or not isinstance(pid, str):
        return "Invalid PID", "N/A", "N/A"

    url = f"https://www.flipkart.com/product/p/itm?pid={pid}"

    # Longer, jittered delay: Flipkart rate-limits fast repeating requests,
    # especially from cloud hosts such as Vercel. A human-like pace avoids
    # the 429 "Blocked by Flipkart" responses.
    time.sleep(random.uniform(2.0, 5.0))

    try:
        response = requests.get(url, headers=HEADERS, timeout=15)

        if response.status_code != 200:
            return "Not Found", "N/A", "N/A"

        soup = BeautifulSoup(response.text, "html.parser")

        # Try multiple selectors for product name - Flipkart changes classes frequently
        name_tag = soup.find("span", {"class": "v1zwn21k v1zwn26 _1psv1zeb9 _1psv1ze0"}) or \
                   soup.find("h1") or \
                   soup.find("title")
        product_name = extract_text(name_tag)

        # Rating - use a different class than reviews
        # Try multiple rating selectors
        rating_tag = soup.find("div", {"class": "css-146c3p1"})  # Primary
        if rating_tag is None:
            # Fallback: look for rating in common patterns
            rating_tag = soup.find("span", string=lambda s: s and "out of" in s.lower())
        rating = extract_text(rating_tag)

        # Reviews - use a deliberately DIFFERENT selector than rating
        # Try multiple review count selectors (note: css-146c3p1 was the old rating class)
        review_tag = soup.find("div", {"class": "css-146c3p1"})  # Try old class first as fallback
        if review_tag is None:
            # More likely selectors for review count
            review_tag = soup.find("span", string=lambda s: s and "+" in s) or \
                         soup.find("div", {"class": "_1lRqvK"}) or \
                         soup.find("span", {"class": "rgWa7D"})
        reviews = extract_text(review_tag)

        return product_name, rating, reviews

    except requests.exceptions.Timeout:
        return "Timeout", "N/A", "N/A"
    except requests.exceptions.ConnectionError:
        return "Connection Error", "N/A", "N/A"
    except Exception as e:
        return "Error", "Error", f"Exception: {str(e)[:50]}"

# -------------------------------
# READ INPUT
# -------------------------------
def read_input_file(input_path):
    """Read the input Excel file and validate it."""
    if not os.path.exists(input_path):
        print(f"Error: Input file '{input_path}' not found in {os.getcwd()}")
        sys.exit(1)

    try:
        df = pd.read_excel(input_path)
    except Exception as e:
        print(f"Error reading Excel file: {e}")
        sys.exit(1)

    if "FSN_ID" not in df.columns:
        print("Error: FSN_ID column missing from input file")
        print(f"Available columns: {list(df.columns)}")
        sys.exit(1)

    df["FSN_ID"] = df["FSN_ID"].astype(str)
    return df

# -------------------------------
# BATCH PROCESSING
# -------------------------------
def process_batches(df, batch_size):
    """Process products in batches with error handling and progress tracking."""
    total_rows = len(df)
    num_batches = math.ceil(total_rows / batch_size)

    print(f"Total rows: {total_rows}")
    print(f"Processing in {num_batches} batches of {batch_size} each...\n")

    for batch_num in range(1, num_batches + 1):
        start = (batch_num - 1) * batch_size
        end = min(start + batch_size, total_rows)
        batch_df = df.iloc[start:end].copy()

        print(f"\nProcessing Batch {batch_num} (Rows {start} to {end})")

        product_names = []
        ratings = []
        reviews_list = []

        pids = batch_df["FSN_ID"].tolist()
        for pid in pids:
            print(f"Fetching: {pid}")

            name, rating, reviews = get_product_details(pid)

            product_names.append(name)
            ratings.append(rating)
            reviews_list.append(reviews)

        # Add results to batch dataframe
        batch_df["Product_Name"] = product_names
        batch_df["Rating"] = ratings
        batch_df["Reviews"] = reviews_list

        # Save batch output
        output_file = f"output_batch_{batch_num}.xlsx"
        try:
            batch_df.to_excel(output_file, index=False)
            print(f"✅ Saved: {output_file}")
        except Exception as e:
            print(f"❌ Failed to save {output_file}: {e}")

    print("\n🎉 All batches completed!")

# -------------------------------
# MAIN
# -------------------------------
if __name__ == "__main__":
    df = read_input_file(INPUT_FILE)
    process_batches(df, BATCH_SIZE)
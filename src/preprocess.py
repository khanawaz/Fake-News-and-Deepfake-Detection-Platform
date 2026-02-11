# src/preprocess.py
"""
Read Fake.csv and True.csv (from data/), combine them, create a single 'text' column
and save a combined CSV ready for training: data/fake_news_dataset.csv
"""

import pandas as pd
import os

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
IN_FAKE = os.path.join(DATA_DIR, "Fake.csv")
IN_TRUE = os.path.join(DATA_DIR, "True.csv")
OUT = os.path.join(DATA_DIR, "fake_news_dataset.csv")

def join_title_text(df):
    # create a single text field: use title + text if available
    if 'title' in df.columns and 'text' in df.columns:
        return df['title'].fillna('') + '. ' + df['text'].fillna('')
    elif 'text' in df.columns:
        return df['text'].fillna('')
    else:
        # fallback: take the first string column
        string_cols = df.select_dtypes(include=['object']).columns
        if len(string_cols) > 0:
            return df[string_cols[0]].fillna('')
        else:
            return pd.Series([''] * len(df))

def main():
    print("Loading CSV files...")
    fake = pd.read_csv(IN_FAKE)
    true = pd.read_csv(IN_TRUE)

    fake['label'] = 0  # 0 = fake
    true['label'] = 1  # 1 = real

    fake['text_combined'] = join_title_text(fake)
    true['text_combined'] = join_title_text(true)

    combined = pd.concat([
        fake[['text_combined', 'label']],
        true[['text_combined', 'label']]
    ], ignore_index=True)

    combined = combined.sample(frac=1, random_state=42).reset_index(drop=True)  # shuffle
    combined.columns = ['text', 'label']
    combined.to_csv(OUT, index=False)
    print(f"Saved cleaned dataset to: {OUT}")
    print("Rows:", len(combined))

if __name__ == "__main__":
    main()

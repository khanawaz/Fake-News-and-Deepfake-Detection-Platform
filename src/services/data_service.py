
import os
import re
import pandas as pd
from src.config import Config

class DataService:

    @staticmethod
    def clean_text(text):
        """
        Cleans a single text string:
        - Strips URLs
        - Removes HTML tags
        - Normalizes unicode characters
        - Removes excessive whitespace
        """
        if not isinstance(text, str):
            return ""
        # Remove URLs
        text = re.sub(r'http\S+|www\.\S+', '', text)
        # Remove HTML tags
        text = re.sub(r'<[^>]+>', '', text)
        # Remove special characters but keep basic punctuation
        text = re.sub(r'[^\w\s.,!?\'-]', ' ', text)
        # Normalize whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    @staticmethod
    def load_and_preprocess():
        """
        Reads Fake.csv and True.csv from data directory, combines them,
        cleans text, creates a single 'text' column, and saves to 'fake_news_dataset.csv'.
        Returns the path to the processed dataset.
        """
        fake_path = os.path.join(Config.DATA_DIR, "Fake.csv")
        true_path = os.path.join(Config.DATA_DIR, "True.csv")
        output_path = Config.FAKE_NEWS_DATASET

        if not os.path.exists(fake_path) or not os.path.exists(true_path):
            raise FileNotFoundError(f"Source CSV files not found in {Config.DATA_DIR}")

        print("Loading CSV files...")
        fake = pd.read_csv(fake_path)
        true = pd.read_csv(true_path)

        fake['label'] = 0  # Fake
        true['label'] = 1  # Real

        fake['text_combined'] = DataService._join_title_text(fake).apply(DataService.clean_text)
        true['text_combined'] = DataService._join_title_text(true).apply(DataService.clean_text)

        print("Combining and cleaning datasets...")
        combined = pd.concat([
            fake[['text_combined', 'label']],
            true[['text_combined', 'label']]
        ], ignore_index=True)

        # Drop any rows with empty text after cleaning
        combined = combined[combined['text_combined'].str.len() > 10]

        combined = combined.sample(frac=1, random_state=42).reset_index(drop=True)
        combined.columns = ['text', 'label']
        
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        combined.to_csv(output_path, index=False)
        print(f"Saved cleaned dataset to: {output_path}")
        print(f"Total rows: {len(combined)}")
        print(f"Class distribution:\n{combined['label'].value_counts().to_string()}")
        
        return output_path

    @staticmethod
    def _join_title_text(df):
        """Helper to combine title and text columns if they exist."""
        if 'title' in df.columns and 'text' in df.columns:
            return df['title'].fillna('') + '. ' + df['text'].fillna('')
        elif 'text' in df.columns:
            return df['text'].fillna('')
        else:
            string_cols = df.select_dtypes(include=['object']).columns
            if len(string_cols) > 0:
                return df[string_cols[0]].fillna('')
            else:
                return pd.Series([''] * len(df))

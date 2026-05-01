import random
import string

import firebase_admin
from firebase_admin import auth, credentials, firestore
import pandas as pd
import sys

cred = credentials.Certificate('virtual-microscope-beta-firebase-adminsdk-eizj3-1c0ebc0b2b.json')
firebase_admin.initialize_app(cred)
db = firestore.client()

excel_file = sys.argv[1]

users_df = pd.read_excel(excel_file)

errors = []

for idx, row in users_df.iterrows():
    try:
        user = auth.get_user_by_email(row['email'].strip())
    except firebase_admin.auth.UserNotFoundError:
        errors.append(row['email'])
        auth.create_user(email=row['email'], password=row['password'])
        print(f"{row['email']} not found...created")
    else:
        auth.update_user(user.uid, password=row['password'])
        print(f"{row['email']} updated.")

print(errors)

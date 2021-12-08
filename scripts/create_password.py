import random
import string

import firebase_admin
from firebase_admin import auth, credentials, firestore
import pandas as pd
import sys

cred = credentials.Certificate('virtual-microscope-beta-9502abb0ae18.json')
firebase_admin.initialize_app(cred)
db = firestore.client()


def generate_password(x, length=8):
    letters = string.ascii_letters
    return ''.join(random.choice(letters) for i in range(length))


users_df = pd.read_excel('team.xlsx')
users_df['password'] = ''
users_df['password'] = users_df['password'].apply(generate_password)

users_df.to_excel('team-pwd.xlsx', index=False)

errors = []

for idx, row in users_df.iterrows():
    try:
        user = auth.get_user_by_email(row['email'])
    except firebase_admin.auth.UserNotFoundError:
        errors.append(row['email'])
        auth.create_user(email=row['email'], password=row['password'])
        print(f"{row['email']} not found...created")
    else:
        auth.update_user(user.uid, password=row['password'])
        print(f"{row['email']} updated.")

print(errors)

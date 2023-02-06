import pathlib

import firebase_admin
from firebase_admin import auth, credentials
import pandas as pd
import click


@click.command()
@click.option('--excel-file', help='Excel file')
@click.option('--cert-file', help='Certificate file')
def main(excel_file, cert_file):
    cred = credentials.Certificate(cert_file)
    firebase_admin.initialize_app(cred)
    users_df = pd.read_excel(excel_file)

    errors = []

    for idx, row in users_df.iterrows():
        try:
            user = auth.get_user_by_email(row['email'])
        except firebase_admin.auth.UserNotFoundError:
            print(f"{row['email']} not found...skipped")
        else:
            auth.delete_user(user.uid)
            print(f"{row['email']} deleted.")


if __name__ == '__main__':
    main()

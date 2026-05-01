import random
import string
import pathlib

import firebase_admin
from firebase_admin import auth, credentials
import pandas as pd
import click


def generate_password(x, length=8):
    letters = string.ascii_uppercase
    return ''.join(random.choice(letters) for i in range(length))


@click.command()
@click.option('--excel-file', help='Excel file')
@click.option('--cert-file', help='Certificate file')
def main(excel_file, cert_file):
    cred = credentials.Certificate(cert_file)
    firebase_admin.initialize_app(cred)
    excel_fp = pathlib.Path(excel_file)
    out_fp = pathlib.Path(excel_fp.parent, excel_fp.stem + '-pwd' + excel_fp.suffix)
    users_df = pd.read_excel(excel_file)
    users_df['password'] = ''
    users_df['password'] = users_df['password'].apply(generate_password)

    users_df.to_excel(str(out_fp), index=False)

    errors = []

    for idx, row in users_df.iterrows():
        try:
            user = auth.get_user_by_email(row['email'])
        except firebase_admin.auth.UserNotFoundError:
            errors.append(row['email'])
            try:
                auth.create_user(email=row['email'], password=row['password'])
            except firebase_admin.exceptions.InvalidArgumentError:
                print(f"{row['email']} is not valid.")
            else:
                print(f"{row['email']} not found...created")
        else:
            auth.update_user(user.uid, password=row['password'])
            print(f"{row['email']} updated.")

    print(errors)


if __name__ == '__main__':
    main()

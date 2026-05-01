import pathlib
import random
import string

import firebase_admin
from firebase_admin import auth, credentials
from gooey import Gooey, GooeyParser
import pandas as pd


def generate_password(_, length=8):
    letters = string.ascii_uppercase
    return ''.join(random.choice(letters) for _ in range(length))


def initialize_firebase(cert_file):
    if not firebase_admin._apps:
        cred = credentials.Certificate(cert_file)
        firebase_admin.initialize_app(cred)


def read_users(excel_file):
    users_df = pd.read_excel(excel_file)
    if 'email' not in users_df.columns:
        raise ValueError("Excel file must contain an 'email' column.")
    return users_df


def normalize_email(value):
    return str(value).strip()


def sync_passwords(users_df):
    errors = []

    for _, row in users_df.iterrows():
        email = normalize_email(row['email'])
        password = str(row['password'])

        try:
            user = auth.get_user_by_email(email)
        except firebase_admin.auth.UserNotFoundError:
            errors.append(email)
            try:
                auth.create_user(email=email, password=password)
            except firebase_admin.exceptions.InvalidArgumentError:
                print(f"{email} is not valid.")
            else:
                print(f"{email} not found...created")
        else:
            auth.update_user(user.uid, password=password)
            print(f"{email} updated.")

    print(errors)


def create_passwords(excel_file, password_length, output_file=None):
    excel_path = pathlib.Path(excel_file)
    users_df = read_users(excel_file)
    users_df['password'] = ''
    users_df['password'] = users_df['password'].apply(
        lambda value: generate_password(value, password_length)
    )

    if output_file:
        output_path = pathlib.Path(output_file)
    else:
        output_path = pathlib.Path(
            excel_path.parent,
            f'{excel_path.stem}-pwd{excel_path.suffix}',
        )

    users_df.to_excel(str(output_path), index=False)
    return users_df, output_path


@Gooey(
    program_name='Password Manager',
    navigation='SIDEBAR',
    default_size=(720, 620),
    optional_cols=1,
)
def main():
    parser = GooeyParser(description='Generate Firebase passwords from an Excel file and apply them.')
    parser.add_argument(
        'excel_file',
        metavar='Excel file',
        widget='FileChooser',
        help='Excel file containing an email column.',
    )
    parser.add_argument(
        'cert_file',
        metavar='Certificate file',
        widget='FileChooser',
        help='Firebase service account certificate JSON file.',
    )
    parser.add_argument(
        '--password-length',
        type=int,
        default=8,
        metavar='Password length',
        help='Length of generated passwords.',
    )
    parser.add_argument(
        '--output-file',
        widget='FileSaver',
        metavar='Output file',
        help='Optional output Excel file for generated passwords.',
    )

    args = parser.parse_args()

    initialize_firebase(args.cert_file)

    users_df, output_path = create_passwords(
        excel_file=args.excel_file,
        password_length=args.password_length,
        output_file=args.output_file,
    )
    print(f'Generated password file: {output_path}')

    sync_passwords(users_df)


if __name__ == '__main__':
    main()

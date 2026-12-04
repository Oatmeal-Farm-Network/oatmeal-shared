// Who is signed in. Same localStorage keys as Oatmeal Farm Network's sign-in.

export function readSession() {
  const token = localStorage.getItem('access_token') || localStorage.getItem('AccessToken');
  const peopleId = localStorage.getItem('people_id') || localStorage.getItem('PeopleID');
  const firstName = localStorage.getItem('first_name') || localStorage.getItem('PeopleFirstName') || '';
  return token && peopleId ? { firstName, peopleId } : null;
}

export function signOut() {
  ['access_token', 'people_id', 'first_name', 'last_name', 'access_level',
    'AccessToken', 'PeopleID', 'PeopleFirstName', 'PeopleLastName', 'AccessLevel',
    'selected_business_id'].forEach(k => localStorage.removeItem(k));
}

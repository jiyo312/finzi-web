// A category a transaction belongs to. The API chooses it from the categories
// table when the transaction is saved.
export type Category = {
  id: string
  name: string
}

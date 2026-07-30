export class SearchFilter {
  constructor(
    public page: number = 0,
    public query: string = '',
    public size: number = 10,
    public status?: boolean // Add this line
  ) {}
}
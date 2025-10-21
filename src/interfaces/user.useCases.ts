export default interface UserUseCases {
    register(
        email: string,
        password: string
    ): Promise<void>;
}
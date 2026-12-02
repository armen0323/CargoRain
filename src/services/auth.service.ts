import { api } from "../connection/api";
import { toApiError } from "../connection/api-error";
import { EndpointsEnum } from "../enums/endpoints.enum";

class AuthService {
  // An invited member signing in with the temporary password gets
  // `passwordChangeRequired` + `invitationToken` instead of a session
  async login(data: LoginPayload): Promise<LoginResult> {
    try {
      const response = await api.post<LoginResult>(EndpointsEnum.login, data);
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async register(data: RegisterPayload): Promise<{ message: string }> {
    try {
      const response = await api.post(EndpointsEnum.register, data);
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Verifies the account and signs the user in (returns the same shape as login)
  async verifyOtp(data: VerifyOtpPayload): Promise<LoginResponse> {
    try {
      const response = await api.post<LoginResponse>(
        EndpointsEnum.verifyOtp,
        data,
      );
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Invited member sets their own password; answers with a session like login
  async acceptInvitation(data: AcceptInvitationPayload): Promise<LoginResponse> {
    try {
      const response = await api.post<LoginResponse>(
        EndpointsEnum.acceptInvitation,
        data,
      );
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async resendOtp(data: { email: string }): Promise<{ message: string }> {
    try {
      const response = await api.post(EndpointsEnum.resendOtp, data);
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      const response = await api.post<AuthTokens>(EndpointsEnum.refreshToken, {
        refreshToken,
      });
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async logout(): Promise<void> {
    try {
      await api.post(EndpointsEnum.logout);
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // Also used to resend the reset code
  async forgotPassword(data: { email: string }): Promise<{ message: string }> {
    try {
      const response = await api.post(EndpointsEnum.forgotPassword, data);
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async verifyForgotOtp(
    data: VerifyOtpPayload,
  ): Promise<{ message: string; resetToken: string }> {
    try {
      const response = await api.post(EndpointsEnum.verifyForgotOtp, data);
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  async resetPassword(data: ResetPasswordPayload): Promise<{ message: string }> {
    try {
      const response = await api.post(EndpointsEnum.resetPassword, data);
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

  // One step, no OTP. Other devices are signed out; this device gets new tokens to store
  async changePassword(
    data: ChangePasswordPayload,
  ): Promise<ChangePasswordResponse> {
    try {
      const response = await api.patch<ChangePasswordResponse>(
        EndpointsEnum.changePassword,
        data,
      );
      return response.data;
    } catch (error) {
      return Promise.reject(toApiError(error));
    }
  }

}

export const authservice = new AuthService();

// import { ErrorHandler, Injectable, Injector } from '@angular/core';
// import { HttpErrorResponse } from '@angular/common/http';
// import { MatSnackBar } from '@angular/material/snack-bar';

// @Injectable()
// export class GlobalErrorHandlerService implements ErrorHandler {

//   constructor(private injector: Injector) { }

//   handleError(error: any) {
//     const snackBar = this.injector.get(MatSnackBar);

//     if (error instanceof HttpErrorResponse) {
//       // HTTP error
//       this.handleHttpError(error, snackBar);
//     } else {
//       // Client-side or generic error
//       this.handleClientError(error, snackBar);
//     }

//     // Always log the error to the console for debugging
//     console.error('Error occurred:', error);
//   }

//   private handleHttpError(error: HttpErrorResponse, snackBar: MatSnackBar) {
//     let message = 'An unknown error occurred!';
    
//     if (error.error instanceof ErrorEvent) {
//       // Client-side error (e.g., browser issues, local network errors)
//       message = `Client-side error: ${error.error.message}`;
//     } else {
//       // Server-side error
//       if (error.status === 0) {
//         // No response from server, handle network-related issues like VPN or no internet
//         if (navigator.onLine) {
//           message = 'It seems the VPN is off. Please check your VPN connection.';
//         } else {
//           message = 'No Internet connection. Please check your network.';
//         }
//       } else {
//         // Use the message from the backend if available
//         message = error.error?.message || `Unexpected error: ${error.statusText || 'Unknown Error'} (Code: ${error.status})`;
//       }
//     }

//     snackBar.open(message, 'Close', {
//       duration: 5000,
//     });
//   }

//   private handleClientError(error: Error, snackBar: MatSnackBar) {
//     // Handle any general client-side errors
//     snackBar.open('An error occurred: ' + error.message, 'Close', {
//       duration: 5000,
//     });
//   }
// }

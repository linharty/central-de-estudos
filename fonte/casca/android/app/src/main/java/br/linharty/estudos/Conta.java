package br.linharty.estudos;

import android.app.Activity;
import androidx.credentials.*;
import androidx.credentials.exceptions.*;
import com.google.android.libraries.identity.googleid.*;
import java.util.function.Consumer;

// Escolha de conta do Google pela janela do próprio Android. Devolve o comprovante ou "erro:motivo".
class Conta {
  static void entra(Activity a, String cliente, String nonce, Consumer<String> fim) {
    try {
      GetSignInWithGoogleOption o = new GetSignInWithGoogleOption.Builder(cliente).setNonce(nonce).build();
      CredentialManager.create(a).getCredentialAsync(a, new GetCredentialRequest.Builder().addCredentialOption(o).build(), null, a.getMainExecutor(), new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
        @Override public void onResult(GetCredentialResponse r) {
          Credential c = r.getCredential();
          if (c instanceof CustomCredential && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) fim.accept(GoogleIdTokenCredential.createFrom(c.getData()).getIdToken()); else fim.accept("erro:erro");
        }
        @Override public void onError(GetCredentialException e) { android.util.Log.w("linharty", "google", e); fim.accept(e instanceof GetCredentialCancellationException ? "erro:cancelado" : e instanceof NoCredentialException ? "erro:semconta" : "erro:erro"); }
      });
    } catch (Exception | LinkageError e) { android.util.Log.w("linharty", "google", e); fim.accept("erro:erro"); }
  }
}

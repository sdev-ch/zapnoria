/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
import androidx.media3.common.PlaybackException;
final class PlaybackRecovery {
 private PlaybackRecovery(){}
 static boolean retryable(int error){return error==PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_FAILED||error==PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_TIMEOUT||error==PlaybackException.ERROR_CODE_BEHIND_LIVE_WINDOW;}
 static long delayMs(int attempt){return 1000L << Math.max(0,Math.min(2,attempt-1));}
}

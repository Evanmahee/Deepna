package com.deepna.app.widget

import android.content.Context
import androidx.glance.GlanceId
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.provideContent
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

class DeepnaWidget : GlanceAppWidget() {
  override suspend fun provideGlance(context: Context, id: GlanceId) {
    val snapshot = WidgetApi.loadSnapshot(context)
    provideContent {
      DeepnaWidgetContent(snapshot = snapshot)
    }
  }
}

class DeepnaWidgetReceiver : GlanceAppWidgetReceiver() {
  override val glanceAppWidget = DeepnaWidget()
}

object WidgetApi {
  private const val PREFS = "deepna_widget"
  private const val TOKEN_KEY = "api_token"
  private const val API_BASE = "https://YOUR_DOMAIN"

  fun saveToken(context: Context, token: String) {
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      .edit()
      .putString(TOKEN_KEY, token)
      .apply()
    scheduleRefresh(context)
  }

  fun scheduleRefresh(context: Context) {
    val work = OneTimeWorkRequestBuilder<WidgetRefreshWorker>().build()
    WorkManager.getInstance(context).enqueue(work)
  }

  suspend fun loadSnapshot(context: Context): JSONObject? = withContext(Dispatchers.IO) {
    val token = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      .getString(TOKEN_KEY, null) ?: return@withContext null

    val connection = URL("$API_BASE/api/widget/snapshot").openConnection() as HttpURLConnection
    connection.requestMethod = "GET"
    connection.setRequestProperty("Authorization", "Bearer $token")

    if (connection.responseCode != 200) return@withContext null
    val body = connection.inputStream.bufferedReader().readText()
    JSONObject(body)
  }
}

// UI composable Glance à compléter selon les tailles small / medium / large.

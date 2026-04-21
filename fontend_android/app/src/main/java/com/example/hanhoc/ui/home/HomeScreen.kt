package com.example.hanhoc.ui.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.hanhoc.domain.UiResult

@Composable
fun HomeScreen(viewModel: HomeViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    when (val s = state) {
        UiResult.Idle, UiResult.Loading -> {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
        }
        is UiResult.Error -> {
            Box(Modifier.fillMaxSize().padding(16.dp), contentAlignment = Alignment.Center) {
                Text(s.message, color = MaterialTheme.colorScheme.error)
            }
        }
        is UiResult.Success -> {
            val d = s.data
            Column(
                modifier = Modifier.fillMaxSize().padding(16.dp).verticalScroll(rememberScrollState()),
            ) {
                Text("Trang chủ", style = MaterialTheme.typography.headlineMedium)
                Spacer(Modifier.height(16.dp))
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp)) {
                        Text("Xin chào, ${d.me.displayName}", style = MaterialTheme.typography.titleLarge)
                        Spacer(Modifier.height(4.dp))
                        Text("HSK ${d.me.hskLevel} · TOCFL ${d.me.tocflLevel}")
                    }
                }
                Spacer(Modifier.height(12.dp))
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp)) {
                        Text("Tiến độ", style = MaterialTheme.typography.titleMedium)
                        Spacer(Modifier.height(8.dp))
                        val weeklyMinutes = d.progress.weekly.sumOf { it.minutesStudied }
                        val weeklyXp = d.progress.weekly.sumOf { it.xpEarned }
                        StatRow("Tổng XP", d.progress.user.totalXp.toString())
                        StatRow("Streak hiện tại", "${d.progress.user.currentStreak} ngày")
                        StatRow("Streak dài nhất", "${d.progress.user.longestStreak} ngày")
                        StatRow("Phút học tuần này", "%.1f".format(weeklyMinutes))
                        StatRow("XP tuần này", weeklyXp.toString())
                        StatRow("Mục tiêu/ngày", "${d.progress.user.dailyGoalMinutes} phút")
                        StatRow("Thẻ cần ôn", d.progress.dueCount.toString())
                        StatRow("Thẻ đã thuộc", "${d.progress.masteredCards}/${d.progress.totalCards}")
                    }
                }
            }
        }
    }
}

@Composable
private fun StatRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 2.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(label)
        Text(value, style = MaterialTheme.typography.titleSmall)
    }
}
